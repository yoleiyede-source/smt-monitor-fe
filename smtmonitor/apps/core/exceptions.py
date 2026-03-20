"""
Custom exception handlers for the API.
"""
from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status


def custom_exception_handler(exc, context):
    """
    Custom exception handler that returns a consistent error format.
    """
    response = exception_handler(exc, context)

    if response is not None:
        custom_response_data = {
            'error': True,
            'message': str(exc),
            'status_code': response.status_code,
            'details': response.data
        }
        response.data = custom_response_data

    return response


class ServiceException(Exception):
    """Base exception for service layer errors."""
    pass


class ValidationException(ServiceException):
    """Exception for validation errors."""
    pass


class ResourceNotFoundException(ServiceException):
    """Exception for resource not found errors."""
    pass


class PermissionDeniedException(ServiceException):
    """Exception for permission denied errors."""
    pass


class BudgetExceededException(ServiceException):
    """Exception for budget exceeded errors."""
    pass
