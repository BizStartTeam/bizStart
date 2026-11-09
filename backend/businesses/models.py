import uuid
from datetime import datetime
from django.conf import settings
from django.db import models


class SyncModel(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    is_deleted = models.BooleanField(default=False)

    class Meta:
        abstract = True


class Business(SyncModel):
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="businesses")
    name = models.CharField(max_length=100)
    category = models.CharField(max_length=50)   # np. "vegetable stall"
    customers = models.TextField(blank=True)
    trading_days_per_month = models.PositiveSmallIntegerField(default=25)
    currency = models.CharField(max_length=3, default="KES")

    def __str__(self):
        return self.name


class BudgetItem(SyncModel):
    business = models.ForeignKey(Business, on_delete=models.CASCADE, related_name="startup_items")
    name = models.CharField(max_length=100)
    amount = models.PositiveIntegerField()

    def __str__(self):
        return self.name, self.amount


class Transaction(SyncModel):  # taki Dailytracker pieniążków
    class Kind(models.TextChoices):
        INCOME = "income"
        EXPENSE = "expense"

    business = models.ForeignKey(Business, on_delete=models.CASCADE, related_name="transactions")
    kind = models.CharField(max_length=7, choices=Kind) # trzeba to będzie ustalić jako wybór w tabeli niżeli ręczne wpisywane
    amount = models.PositiveIntegerField()
    category = models.CharField(max_length=50, blank=True)
    date = models.DateField(default=datetime.date.today)
    note = models.CharField(blank=True)

    def __str__(self):
        return self.business, self.kind, self.amount, self.category, self.date


class Scenario(SyncModel):     # gdyby coś szło nie tak, takie symulowamie czy pewne np. transkacje mają sens
    business = models.ForeignKey(Business, on_delete=models.CASCADE, related_name="scenarios")
    name = models.CharField(max_length=100)
    sales_change_pct = models.IntegerField(default=0)
    cost_change_pct = models.IntegerField(default=0)
    savings_pct = models.PositiveSmallIntegerField(default=0)

    def __str__(self):
        return self.name, self.business


# Create your models here.
