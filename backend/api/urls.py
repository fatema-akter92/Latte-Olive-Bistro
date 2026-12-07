from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    RegisterView,
    LoginView,
    ProfileView,
    CategoryViewSet,
    FoodItemViewSet,
    RestaurantTableViewSet,
    CartView,
    CartAddView,
    CartItemUpdateView,
    CartClearView,
    OrderViewSet,
    PaymentViewSet,
    DashboardStatsView,
    CustomerListView,
    ReservationViewSet,
)

router = DefaultRouter()
router.register(r'categories', CategoryViewSet, basename='category')
router.register(r'foods', FoodItemViewSet, basename='fooditem')
router.register(r'tables', RestaurantTableViewSet, basename='table')
router.register(r'orders', OrderViewSet, basename='order')
router.register(r'payments', PaymentViewSet, basename='payment')
router.register(r'reservations', ReservationViewSet, basename='reservation')

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),
    path('profile/', ProfileView.as_view(), name='profile'),
    path('cart/', CartView.as_view(), name='cart'),
    path('cart/add/', CartAddView.as_view(), name='cart-add'),
    path('cart/clear/', CartClearView.as_view(), name='cart-clear'),
    path('cart/items/<int:pk>/', CartItemUpdateView.as_view(), name='cart-item-update'),
    path('dashboard/', DashboardStatsView.as_view(), name='dashboard'),
    path('customers/', CustomerListView.as_view(), name='customers'),
    path('', include(router.urls)),
]
