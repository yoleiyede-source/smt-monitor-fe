"""
Client management models for agency users.
"""
from django.db import models
from django.contrib.auth import get_user_model
from apps.core.mixins import TimestampMixin, SoftDeleteMixin

User = get_user_model()


class Client(TimestampMixin, SoftDeleteMixin):
    """Model for clients managed by agencies."""
    
    STATUS_CHOICES = (
        ('active', 'Active'),
        ('inactive', 'Inactive'),
        ('pending', 'Pending'),
    )
    
    # Agency that manages this client
    agency = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='clients',
        limit_choices_to={'user_type': 'agency'}
    )
    
    # Client information
    name = models.CharField(max_length=255)
    industry = models.CharField(max_length=100, blank=True)
    company_size = models.CharField(max_length=50, blank=True)
    website = models.URLField(blank=True)
    
    # Contact information
    contact_name = models.CharField(max_length=255, blank=True)
    contact_email = models.EmailField()
    contact_phone = models.CharField(max_length=20, blank=True)
    
    # Address
    address = models.TextField(blank=True)
    city = models.CharField(max_length=100, blank=True)
    state = models.CharField(max_length=100, blank=True)
    country = models.CharField(max_length=100, blank=True)
    postal_code = models.CharField(max_length=20, blank=True)
    
    # Business details
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='active')
    total_budget = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0.00,
        help_text='Total budget allocated for this client'
    )
    notes = models.TextField(blank=True)
    
    # Logo/branding
    logo = models.ImageField(upload_to='client_logos/', blank=True, null=True)
    
    class Meta:
        db_table = 'clients'
        verbose_name = 'Client'
        verbose_name_plural = 'Clients'
        ordering = ['-created_at']
        unique_together = ['agency', 'contact_email']
        indexes = [
            models.Index(fields=['agency', 'status']),
        ]
    
    def __str__(self):
        return f"{self.name} - {self.agency.email}"
    
    @property
    def services_count(self):
        """Get count of monitoring services for this client."""
        return self.monitoring_services.count()
    
    @property
    def active_services_count(self):
        """Get count of active monitoring services."""
        return self.monitoring_services.filter(status='active').count()


class ClientContact(TimestampMixin):
    """Additional contacts for a client."""
    
    client = models.ForeignKey(
        Client,
        on_delete=models.CASCADE,
        related_name='contacts'
    )
    
    name = models.CharField(max_length=255)
    title = models.CharField(max_length=100, blank=True)
    email = models.EmailField()
    phone = models.CharField(max_length=20, blank=True)
    is_primary = models.BooleanField(default=False)
    
    class Meta:
        db_table = 'client_contacts'
        verbose_name = 'Client Contact'
        verbose_name_plural = 'Client Contacts'
        ordering = ['-is_primary', 'name']
    
    def __str__(self):
        return f"{self.name} - {self.client.name}"


class ClientNote(TimestampMixin):
    """Notes/comments about clients."""
    
    client = models.ForeignKey(
        Client,
        on_delete=models.CASCADE,
        related_name='client_notes'
    )
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='client_notes'
    )
    
    note = models.TextField()
    is_important = models.BooleanField(default=False)
    
    class Meta:
        db_table = 'client_notes'
        verbose_name = 'Client Note'
        verbose_name_plural = 'Client Notes'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"Note for {self.client.name} by {self.user.email}"
