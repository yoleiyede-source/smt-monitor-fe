"""
Custom permissions for the API.
"""
from rest_framework import permissions


class IsOwnerOrReadOnly(permissions.BasePermission):
    """
    Custom permission to only allow owners of an object to edit it.
    """
    def has_object_permission(self, request, view, obj):
        # Read permissions are allowed to any request
        if request.method in permissions.SAFE_METHODS:
            return True

        # Write permissions are only allowed to the owner
        return obj.user == request.user


class IsAgencyUser(permissions.BasePermission):
    """
    Permission to check if user is an agency user.
    """
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.user_type == 'agency'


class IsSingleUser(permissions.BasePermission):
    """
    Permission to check if user is a single user.
    """
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.user_type == 'single'


class IsServiceOwner(permissions.BasePermission):
    """
    Permission to check if user owns the monitoring service.
    """
    def has_object_permission(self, request, view, obj):
        # For agency users, check if they manage the client
        if request.user.user_type == 'agency':
            return obj.client and obj.client.agency == request.user
        # For single users, check direct ownership
        return obj.user == request.user


class IsClientManager(permissions.BasePermission):
    """
    Permission to check if agency user manages the client.
    """
    def has_object_permission(self, request, view, obj):
        return (
            request.user.is_authenticated and
            request.user.user_type == 'agency' and
            obj.agency == request.user
        )
