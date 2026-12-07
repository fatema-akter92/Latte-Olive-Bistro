from rest_framework import permissions


class IsAdminRole(permissions.BasePermission):
    """Allow access only to authenticated users with role='admin'."""

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.role == 'admin'
        )


class IsAdminOrStaffRole(permissions.BasePermission):
    """Allow access to authenticated admin or staff users."""

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.role in ('admin', 'staff')
        )


class IsAdminOrReadOnly(permissions.BasePermission):
    """Allow read-only access to anyone, write access only to admins."""

    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.role == 'admin'
        )
