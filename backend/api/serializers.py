from decimal import Decimal
from rest_framework import serializers
from django.contrib.auth import get_user_model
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

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    """Serializer for user profile and admin customer listing."""

    order_count = serializers.SerializerMethodField()
    total_spent = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id',
            'username',
            'email',
            'first_name',
            'last_name',
            'role',
            'phone',
            'address',
            'date_joined',
            'order_count',
            'total_spent',
        ]
        read_only_fields = ['id', 'role', 'date_joined']

    def get_order_count(self, obj):
        return obj.orders.count()

    def get_total_spent(self, obj):
        total = sum(
            (o.total_amount for o in obj.orders.exclude(status='Cancelled')),
            Decimal('0.00'),
        )
        return str(total)


class RegisterSerializer(serializers.ModelSerializer):
    """Serializer for customer registration with password hashing."""

    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        fields = [
            'id',
            'username',
            'email',
            'password',
            'first_name',
            'last_name',
            'phone',
            'address',
        ]

    def create(self, validated_data):
        password = validated_data.pop('password')
        user = User(**validated_data, role='customer')
        user.set_password(password)
        user.save()
        Cart.objects.get_or_create(user=user)
        return user


class CategorySerializer(serializers.ModelSerializer):
    """Serializer for food categories."""

    food_count = serializers.IntegerField(source='food_items.count', read_only=True)

    class Meta:
        model = Category
        fields = ['id', 'name', 'description', 'food_count', 'created_at']


class FoodItemSerializer(serializers.ModelSerializer):
    """Serializer for menu food items."""

    category_name = serializers.CharField(source='category.name', read_only=True)
    display_image = serializers.SerializerMethodField()

    class Meta:
        model = FoodItem
        fields = [
            'id',
            'name',
            'description',
            'image',
            'image_url',
            'display_image',
            'category',
            'category_name',
            'price',
            'prep_time',
            'spice_level',
            'is_available',
            'created_at',
        ]

    def get_display_image(self, obj):
        if obj.image:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.image.url)
            return obj.image.url
        return obj.image_url or ''


class RestaurantTableSerializer(serializers.ModelSerializer):
    """Serializer for restaurant dining tables."""

    class Meta:
        model = RestaurantTable
        fields = ['id', 'table_number', 'seating_capacity', 'status', 'zone_name', 'interior_image']


class ReservationSerializer(serializers.ModelSerializer):
    """Serializer for advance table reservations with occasion & theme."""

    table_number = serializers.IntegerField(source='table.table_number', read_only=True)
    zone_name = serializers.CharField(source='table.zone_name', read_only=True)
    customer_username = serializers.CharField(source='customer.username', read_only=True)

    class Meta:
        model = Reservation
        fields = [
            'id',
            'reservation_code',
            'customer',
            'customer_username',
            'guest_name',
            'guest_phone',
            'table',
            'table_number',
            'zone_name',
            'reservation_date',
            'reservation_time',
            'guests_count',
            'occasion',
            'decoration_theme',
            'special_requests',
            'status',
            'created_at',
        ]
        read_only_fields = ['id', 'reservation_code', 'customer', 'status', 'created_at']


class CartItemSerializer(serializers.ModelSerializer):
    """Serializer for items inside a customer's shopping cart."""

    food_name = serializers.CharField(source='food_item.name', read_only=True)
    food_price = serializers.DecimalField(
        source='food_item.price', max_digits=10, decimal_places=2, read_only=True
    )
    food_image = serializers.SerializerMethodField()
    is_available = serializers.BooleanField(source='food_item.is_available', read_only=True)
    subtotal = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = CartItem
        fields = [
            'id',
            'food_item',
            'food_name',
            'food_price',
            'food_image',
            'is_available',
            'quantity',
            'subtotal',
        ]

    def get_food_image(self, obj):
        if obj.food_item.image:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.food_item.image.url)
            return obj.food_item.image.url
        return obj.food_item.image_url or ''


class CartSerializer(serializers.ModelSerializer):
    """Serializer for the shopping cart with backend-computed total."""

    items = CartItemSerializer(many=True, read_only=True)
    total_price = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = Cart
        fields = ['id', 'items', 'total_price', 'updated_at']


class OrderItemSerializer(serializers.ModelSerializer):
    """Serializer for order line items with snapshotted unit price."""

    food_name = serializers.CharField(source='food_item.name', read_only=True)
    subtotal = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = OrderItem
        fields = ['id', 'food_item', 'food_name', 'quantity', 'unit_price', 'subtotal']


class PaymentSerializer(serializers.ModelSerializer):
    """Serializer for billing and payment records."""

    order_number = serializers.CharField(source='order.order_number', read_only=True)
    customer_name = serializers.CharField(source='order.customer.username', read_only=True)

    class Meta:
        model = Payment
        fields = [
            'id',
            'order',
            'order_number',
            'customer_name',
            'amount',
            'payment_method',
            'payment_status',
            'transaction_id',
            'paid_at',
            'created_at',
        ]
        read_only_fields = ['id', 'order', 'amount', 'created_at']


class OrderSerializer(serializers.ModelSerializer):
    """Serializer for customer orders."""

    items = OrderItemSerializer(many=True, read_only=True)
    customer_name = serializers.CharField(source='customer.username', read_only=True)
    customer_email = serializers.CharField(source='customer.email', read_only=True)
    table_number = serializers.IntegerField(source='table.table_number', read_only=True)
    payment = PaymentSerializer(read_only=True)

    class Meta:
        model = Order
        fields = [
            'id',
            'order_number',
            'customer',
            'customer_name',
            'customer_email',
            'table',
            'table_number',
            'total_amount',
            'status',
            'notes',
            'items',
            'payment',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'order_number', 'customer', 'total_amount', 'created_at', 'updated_at']
