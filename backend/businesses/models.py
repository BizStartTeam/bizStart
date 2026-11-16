import uuid
from datetime import date
from django.conf import settings
from django.core.validators import MinValueValidator
from django.db import models


class SyncModel(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4)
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
    starting_capital = models.PositiveIntegerField(default=0)

    @property
    def startup_total(self):
        return (self.startup_items.filter(is_deleted=False)
            .aggregate(total=models.Sum("amount"))["total"] or 0)

    def __str__(self):
        return self.name


class BudgetItem(SyncModel):
    business = models.ForeignKey(Business, on_delete=models.CASCADE, related_name="startup_items")
    name = models.CharField(max_length=100)
    amount = models.PositiveIntegerField()
    unit_price = models.PositiveIntegerField(default=0)
    quantity = models.PositiveSmallIntegerField(default=1, validators=[MinValueValidator(1)])

    def __str__(self):
        return f"{self.name}: {self.amount}"


class Transaction(SyncModel):  # taki Dailytracker pieniążków
    class Kind(models.TextChoices):
        INCOME = "income"
        EXPENSE = "expense"

    business = models.ForeignKey(Business, on_delete=models.CASCADE, related_name="transactions")
    kind = models.CharField(max_length=7, choices=Kind.choices) # trzeba to będzie ustalić jako wybór w tabeli niżeli ręczne wpisywane
    amount = models.PositiveIntegerField()
    category = models.CharField(max_length=50, blank=True)
    date = models.DateField(default=date.today)
    note = models.CharField(max_length=255, blank=True)

    def __str__(self):
        return f"{self.business}: {self.kind} {self.amount} on {self.date}"


class Scenario(SyncModel):     # gdyby coś szło nie tak, takie symulowamie czy pewne np. transkacje mają sens
    business = models.ForeignKey(Business, on_delete=models.CASCADE, related_name="scenarios")
    name = models.CharField(max_length=100)
    sales_change_pct = models.IntegerField(default=0)
    cost_change_pct = models.IntegerField(default=0)
    savings_pct = models.PositiveSmallIntegerField(default=0)

    def __str__(self):
        return f"{self.name} ({self.business})"


# Create your models here.
