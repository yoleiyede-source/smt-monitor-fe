"""
Admin configuration for clients app.
"""
from django.contrib import admin
from .models import Client, ClientContact, ClientNote


class ClientContactInline(admin.TabularInline):
    """Inline admin for client contacts."""
    model = ClientContact
    extra = 1


class ClientNoteInline(admin.StackedInline):
    """Inline admin for client notes."""
    model = ClientNote
    extra = 0
    readonly_fields = ['user', 'created_at']


@admin.register(Client)
class ClientAdmin(admin.ModelAdmin):
    """Admin for clients."""
    
    list_display = [
        'name', 'agency', 'industry', 'status',
        'total_budget', 'services_count', 'created_at'
    ]
    list_filter = ['status', 'industry', 'created_at']
    search_fields = ['name', 'contact_name', 'contact_email', 'agency__email']
    readonly_fields = ['created_at', 'updated_at', 'services_count', 'active_services_count']
    inlines = [ClientContactInline, ClientNoteInline]
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('agency', 'name', 'industry', 'company_size', 'website', 'status')
        }),
        ('Contact Information', {
            'fields': ('contact_name', 'contact_email', 'contact_phone')
        }),
        ('Address', {
            'fields': ('address', 'city', 'state', 'country', 'postal_code')
        }),
        ('Business Details', {
            'fields': ('total_budget', 'notes', 'logo')
        }),
        ('Statistics', {
            'fields': ('services_count', 'active_services_count'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )


@admin.register(ClientContact)
class ClientContactAdmin(admin.ModelAdmin):
    """Admin for client contacts."""
    
    list_display = ['name', 'client', 'email', 'title', 'is_primary', 'created_at']
    list_filter = ['is_primary', 'created_at']
    search_fields = ['name', 'email', 'client__name']


@admin.register(ClientNote)
class ClientNoteAdmin(admin.ModelAdmin):
    """Admin for client notes."""
    
    list_display = ['client', 'user', 'is_important', 'created_at']
    list_filter = ['is_important', 'created_at']
    search_fields = ['note', 'client__name', 'user__email']
    readonly_fields = ['created_at']
