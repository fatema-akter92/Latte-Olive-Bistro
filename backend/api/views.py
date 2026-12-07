import uuid
from decimal import Decimal
from django.contrib.auth import authenticate, get_user_model
from django.db import transaction
from django.db.models import Sum, Count, F
from django.utils import timezone
from rest_framework import generics, permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from .models import (
    Category,
    FoodItem,
    RestaurantTable,
    Cart,
    CartItem,
    Order,
    OrderItem,
    Payment,
    Reservation,
)
from .permissions import IsAdminOrReadOnly, IsAdminOrStaffRole, IsAdminRole
from .serializers import (
    RegisterSerializer,
    UserSerializer,
    CategorySerializer,
    FoodItemSerializer,
    RestaurantTableSerializer,
    CartSerializer,
    OrderSerializer,
    PaymentSerializer,
    ReservationSerializer,
)

User = get_user_model()


class RegisterView(generics.CreateAPIView):
    """POST /api/register/ - Register a new customer account."""

    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response(
            {
                'user': UserSerializer(user).data,
                'access': str(refresh.access_token),
                'refresh': str(refresh),
            },
            status=status.HTTP_201_CREATED,
        )


class LoginView(APIView):
    """POST /api/login/ - Authenticate user and return JWT tokens."""

    permission_classes = [permissions.AllowAny]

    def post(self, request):
        username = request.data.get('username', '').strip()
        password = request.data.get('password', '')
        user = authenticate(username=username, password=password)
        if not user:
            return Response(
                {'detail': 'Invalid username or password.'},
                status=status.HTTP_401_UNAUTHORIZED,
            )
        refresh = RefreshToken.for_user(user)
        return Response(
            {
                'user': UserSerializer(user).data,
                'access': str(refresh.access_token),
                'refresh': str(refresh),
            }
        )


class ProfileView(generics.RetrieveUpdateAPIView):
    """GET/PUT /api/profile/ - Retrieve or update the authenticated user's profile."""

    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user


class CategoryViewSet(viewsets.ModelViewSet):
    """CRUD for food categories (Admin write, public read)."""

    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [IsAdminOrReadOnly]


class FoodItemViewSet(viewsets.ModelViewSet):
    """CRUD for menu food items. Customers only see available items."""

    serializer_class = FoodItemSerializer
    permission_classes = [IsAdminOrReadOnly]

    def get_queryset(self):
        qs = FoodItem.objects.select_related('category').all()
        user = self.request.user
        if not (user.is_authenticated and user.role in ('admin', 'staff')):
            qs = qs.filter(is_available=True)

        category_id = self.request.query_params.get('category')
        if category_id:
            qs = qs.filter(category_id=category_id)

        search = self.request.query_params.get('search')
        if search:
            qs = qs.filter(name__icontains=search)

        ordering = self.request.query_params.get('ordering')
        if ordering == 'price_asc':
            qs = qs.order_by('price')
        elif ordering == 'price_desc':
            qs = qs.order_by('-price')
        elif ordering == 'name':
            qs = qs.order_by('name')
        return qs


class RestaurantTableViewSet(viewsets.ModelViewSet):
    """CRUD for restaurant tables."""

    queryset = RestaurantTable.objects.all()
    serializer_class = RestaurantTableSerializer
    permission_classes = [IsAdminOrReadOnly]


class CartView(APIView):
    """GET /api/cart/ - View current user's shopping cart."""

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        cart, _ = Cart.objects.get_or_create(user=request.user)
        serializer = CartSerializer(cart, context={'request': request})
        return Response(serializer.data)


class CartAddView(APIView):
    """POST /api/cart/add/ - Add an available food item to the cart."""

    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        food_id = request.data.get('food_item')
        quantity = request.data.get('quantity', 1)

        try:
            quantity = int(quantity)
        except (TypeError, ValueError):
            return Response({'detail': 'Quantity must be a valid integer.'}, status=status.HTTP_400_BAD_REQUEST)

        if quantity <= 0:
            return Response({'detail': 'Quantity must be greater than zero.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            food_item = FoodItem.objects.get(pk=food_id)
        except FoodItem.DoesNotExist:
            return Response({'detail': 'Food item not found.'}, status=status.HTTP_404_NOT_FOUND)

        if not food_item.is_available:
            return Response(
                {'detail': 'This food item is currently unavailable.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        cart, _ = Cart.objects.get_or_create(user=request.user)
        cart_item, created = CartItem.objects.get_or_create(
            cart=cart, food_item=food_item, defaults={'quantity': quantity}
        )
        if not created:
            cart_item.quantity += quantity
            cart_item.save()

        serializer = CartSerializer(cart, context={'request': request})
        return Response(serializer.data, status=status.HTTP_200_OK)


class CartItemUpdateView(APIView):
    """PATCH/DELETE /api/cart/items/<pk>/ - Update quantity or remove item from cart."""

    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, pk):
        try:
            cart_item = CartItem.objects.get(pk=pk, cart__user=request.user)
        except CartItem.DoesNotExist:
            return Response({'detail': 'Cart item not found.'}, status=status.HTTP_404_NOT_FOUND)

        quantity = request.data.get('quantity')
        try:
            quantity = int(quantity)
        except (TypeError, ValueError):
            return Response({'detail': 'Quantity must be a valid integer.'}, status=status.HTTP_400_BAD_REQUEST)

        if quantity <= 0:
            cart_item.delete()
        else:
            cart_item.quantity = quantity
            cart_item.save()

        cart = Cart.objects.get(user=request.user)
        return Response(CartSerializer(cart, context={'request': request}).data)


class CartClearView(APIView):
    """DELETE /api/cart/clear/ - Remove all items from the user's cart."""

    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request):
        cart, _ = Cart.objects.get_or_create(user=request.user)
        cart.items.all().delete()
        return Response(CartSerializer(cart, context={'request': request}).data)

    def delete(self, request, pk):
        try:
            cart_item = CartItem.objects.get(pk=pk, cart__user=request.user)
        except CartItem.DoesNotExist:
            return Response({'detail': 'Cart item not found.'}, status=status.HTTP_404_NOT_FOUND)

        cart_item.delete()
        cart = Cart.objects.get(user=request.user)
        return Response(CartSerializer(cart, context={'request': request}).data)


class CartClearView(APIView):
    """DELETE /api/cart/clear/ - Remove all items from the user's cart."""

    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request):
        cart, _ = Cart.objects.get_or_create(user=request.user)
        cart.items.all().delete()
        return Response(CartSerializer(cart, context={'request': request}).data)


class OrderViewSet(viewsets.ModelViewSet):
    """
    Order management:
    - Customers can place orders and view only their own orders.
    - Admin/Staff can view all orders and update order status.
    """

    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]
    http_method_names = ['get', 'post', 'patch', 'head', 'options']

    def get_queryset(self):
        user = self.request.user
        qs = Order.objects.select_related('customer', 'table', 'payment').prefetch_related('items__food_item')
        if user.role in ('admin', 'staff'):
            return qs
        return qs.filter(customer=user)

    @transaction.atomic
    def create(self, request, *args, **kwargs):
        user = request.user
        cart, _ = Cart.objects.get_or_create(user=user)
        cart_items = list(cart.items.select_related('food_item'))

        if not cart_items:
            return Response(
                {'detail': 'Your shopping cart is empty.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        for ci in cart_items:
            if not ci.food_item.is_available:
                return Response(
                    {'detail': f'"{ci.food_item.name}" is currently unavailable.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            if ci.quantity <= 0:
                return Response(
                    {'detail': 'Order quantities must be greater than zero.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        table_id = request.data.get('table')
        table = None
        if table_id:
            try:
                table = RestaurantTable.objects.get(pk=table_id)
            except RestaurantTable.DoesNotExist:
                return Response({'detail': 'Selected table not found.'}, status=status.HTTP_400_BAD_REQUEST)

        notes = request.data.get('notes', '')
        payment_method = request.data.get('payment_method', 'Cash')
        if payment_method not in dict(Payment.METHOD_CHOICES):
            payment_method = 'Cash'

        # Backend calculates total_amount; never trust frontend totals
        total_amount = sum(
            (ci.food_item.price * ci.quantity for ci in cart_items), Decimal('0.00')
        )

        order = Order.objects.create(
            customer=user,
            table=table,
            total_amount=total_amount,
            notes=notes,
            status='Pending',
        )

        for ci in cart_items:
            OrderItem.objects.create(
                order=order,
                food_item=ci.food_item,
                quantity=ci.quantity,
                unit_price=ci.food_item.price,
            )

        Payment.objects.create(
            order=order,
            amount=total_amount,
            payment_method=payment_method,
            payment_status='Pending',
        )

        # Clear cart after placing order
        cart.items.all().delete()

        serializer = self.get_serializer(order)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['patch'], permission_classes=[IsAdminOrStaffRole], url_path='status')
    def update_status(self, request, pk=None):
        """PATCH /api/orders/<id>/status/ - Admin/Staff only."""
        order = self.get_object()
        new_status = request.data.get('status')
        valid_statuses = dict(Order.STATUS_CHOICES)
        if new_status not in valid_statuses:
            return Response(
                {'detail': f'Invalid status. Choose from: {", ".join(valid_statuses.keys())}'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        order.status = new_status
        order.save()
        return Response(self.get_serializer(order).data)


class PaymentViewSet(viewsets.ReadOnlyModelViewSet):
    """Billing & Payment management."""

    serializer_class = PaymentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        qs = Payment.objects.select_related('order', 'order__customer').order_by('-created_at')
        if user.role in ('admin', 'staff'):
            return qs
        return qs.filter(order__customer=user)

    @action(detail=True, methods=['post'], url_path='pay')
    def mark_paid(self, request, pk=None):
        """POST /api/payments/<id>/pay/ - Simulate payment completion."""
        payment = self.get_object()
        if payment.order.status == 'Cancelled':
            return Response(
                {'detail': 'Cannot pay for a cancelled order.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        payment_method = request.data.get('payment_method', payment.payment_method)
        if payment_method in dict(Payment.METHOD_CHOICES):
            payment.payment_method = payment_method
        payment.payment_status = 'Paid'
        payment.transaction_id = f"TXN-{uuid.uuid4().hex[:10].upper()}"
        payment.paid_at = timezone.now()
        payment.save()
        return Response(self.get_serializer(payment).data)


class DashboardStatsView(APIView):
    """GET /api/dashboard/ - Admin dashboard statistics & recent orders."""

    permission_classes = [IsAdminRole]

    def get(self, request):
        today = timezone.localdate()
        non_cancelled = Order.objects.exclude(status='Cancelled')

        total_sales = non_cancelled.aggregate(total=Sum('total_amount'))['total'] or Decimal('0.00')
        today_orders_qs = Order.objects.filter(created_at__date=today)
        today_orders = today_orders_qs.count()
        today_revenue = (
            today_orders_qs.exclude(status='Cancelled').aggregate(total=Sum('total_amount'))['total']
            or Decimal('0.00')
        )
        pending_payments = Payment.objects.filter(payment_status='Pending').exclude(order__status='Cancelled').count()
        table_summary = {
            'Available': RestaurantTable.objects.filter(status='Available').count(),
            'Reserved': RestaurantTable.objects.filter(status='Reserved').count(),
            'Occupied': RestaurantTable.objects.filter(status='Occupied').count(),
            'Total': RestaurantTable.objects.count(),
        }

        status_breakdown = list(
            Order.objects.values('status').annotate(count=Count('id')).order_by('status')
        )

        sales_by_category = list(
            OrderItem.objects.exclude(order__status='Cancelled')
            .values(category_name=F('food_item__category__name'))
            .annotate(
                revenue=Sum(F('unit_price') * F('quantity')),
                items_sold=Sum('quantity'),
            )
            .order_by('-revenue')
        )

        top_selling_items = list(
            OrderItem.objects.exclude(order__status='Cancelled')
            .values(food_name=F('food_item__name'))
            .annotate(
                quantity_sold=Sum('quantity'),
                revenue=Sum(F('unit_price') * F('quantity')),
            )
            .order_by('-quantity_sold')[:6]
        )

        payment_by_method = list(
            Payment.objects.filter(payment_status='Paid')
            .values('payment_method')
            .annotate(total=Sum('amount'), count=Count('id'))
        )

        recent_orders = OrderSerializer(
            Order.objects.select_related('customer', 'table', 'payment')
            .prefetch_related('items__food_item')[:8],
            many=True,
        ).data

        return Response(
            {
                'total_food_items': FoodItem.objects.count(),
                'total_categories': Category.objects.count(),
                'total_customers': User.objects.filter(role='customer').count(),
                'total_orders': Order.objects.count(),
                'today_orders': today_orders,
                'today_revenue': str(today_revenue),
                'pending_payments': pending_payments,
                'table_summary': table_summary,
                'completed_orders': Order.objects.filter(status='Completed').count(),
                'cancelled_orders': Order.objects.filter(status='Cancelled').count(),
                'total_sales': str(total_sales),
                'status_breakdown': status_breakdown,
                'sales_by_category': sales_by_category,
                'top_selling_items': top_selling_items,
                'payment_by_method': payment_by_method,
                'recent_orders': recent_orders,
            }
        )


class CustomerListView(generics.ListAPIView):
    """GET /api/customers/ - Admin-only list of registered customers."""

    serializer_class = UserSerializer
    permission_classes = [IsAdminRole]

    def get_queryset(self):
        return User.objects.filter(role='customer').order_by('-date_joined')


class ReservationViewSet(viewsets.ModelViewSet):
    """Advance table reservations with special occasion & decoration theme."""

    serializer_class = ReservationSerializer
    permission_classes = [permissions.IsAuthenticated]
    http_method_names = ['get', 'post', 'patch', 'head', 'options']

    def get_queryset(self):
        user = self.request.user
        qs = Reservation.objects.select_related('customer', 'table').all()
        if user.role in ('admin', 'staff'):
            return qs
        return qs.filter(customer=user)

    def perform_create(self, serializer):
        serializer.save(customer=self.request.user)

    @action(detail=True, methods=['patch'], permission_classes=[IsAdminOrStaffRole], url_path='status')
    def update_status(self, request, pk=None):
        reservation = self.get_object()
        new_status = request.data.get('status')
        if new_status not in dict(Reservation.STATUS_CHOICES):
            return Response({'detail': 'Invalid reservation status.'}, status=status.HTTP_400_BAD_REQUEST)
        reservation.status = new_status
        reservation.save()
        if new_status == 'Confirmed':
            reservation.table.status = 'Reserved'
            reservation.table.save()
        elif new_status in ('Completed', 'Cancelled'):
            reservation.table.status = 'Available'
            reservation.table.save()
        return Response(self.get_serializer(reservation).data)
