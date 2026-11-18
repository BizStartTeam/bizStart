from rest_framework import serializers
from .models import Business, BudgetItem, Transaction, Scenario
import uuid
from django.db import transaction
from django.utils import timezone
from django.contrib.auth import get_user_model
from .calculations import business_baseline, project

User = get_user_model()


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ("username", "password")

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)


class ActiveItemsListSerializer(serializers.ListSerializer):
    def to_representation(self, data):
        if hasattr(data, "filter"):
            data = data.filter(is_deleted=False)
        return super().to_representation(data)

class StartupItemSerializer(serializers.ModelSerializer):
    id = serializers.UUIDField(required=False)   # bez UniqueValidator, bo to upsert

    class Meta:
        model = BudgetItem
        fields = ("id", "name", "unit_price", "quantity")
        list_serializer_class = ActiveItemsListSerializer


class BusinessSerializer(serializers.ModelSerializer):
    startup_items = StartupItemSerializer(many=True, required=False)
    startup_total = serializers.IntegerField(read_only=True)

    class Meta:
        model = Business
        fields = ("id", "owner", "name", "category", "customers",
                  "trading_days_per_month", "currency", "starting_capital",
                  "startup_items", "startup_total",
                  "created_at", "updated_at", "is_deleted")
        read_only_fields = ("owner", "created_at", "updated_at", "is_deleted")

    @transaction.atomic
    def create(self, validated_data):
        items = validated_data.pop("startup_items", [])
        business = Business.objects.create(**validated_data)
        self._save_items(business, items)
        return business

    @transaction.atomic
    def update(self, instance, validated_data):
        items = validated_data.pop("startup_items", None)
        instance = super().update(instance, validated_data)
        if items is not None:
            self._save_items(instance, items)
        return instance

    def _save_items(self, business, items):
        kept = []
        for item in items:
            item_id = item.pop("id", None) or uuid.uuid4()
            BudgetItem.objects.update_or_create(
                id=item_id, business=business,
                defaults={
                    **item,
                    "amount": item.get("unit_price", 0) * item.get("quantity", 1),
                    "is_deleted": False,
                },
            )
            kept.append(item_id)
        business.startup_items.exclude(id__in=kept).filter(is_deleted=False).update(
            is_deleted=True, updated_at=timezone.now()
        )


class OwnedBusinessRelationSerializer(serializers.ModelSerializer):
    def get_fields(self):
        fields = super().get_fields()
        request = self.context.get("request")
        if request and request.user.is_authenticated:
            fields["business"].queryset = Business.objects.filter(
                owner=request.user,
                is_deleted=False,
            )
        else:
            fields["business"].queryset = Business.objects.none()
        return fields


class BudgetItemSerializer(OwnedBusinessRelationSerializer):
    class Meta:
        model = BudgetItem
        fields = ("id", "business", "name", "amount", "created_at", "updated_at", "is_deleted")
        read_only_fields = ("id", "created_at", "updated_at", "is_deleted")


class TransactionSerializer(OwnedBusinessRelationSerializer):
    class Meta:
        model = Transaction
        fields = (
            "id",
            "business",
            "kind",
            "amount",
            "category",
            "date",
            "note",
            "created_at",
            "updated_at",
            "is_deleted",
        )
        read_only_fields = ("id", "created_at", "updated_at", "is_deleted")


class ScenarioSerializer(OwnedBusinessRelationSerializer):
    baseline = serializers.SerializerMethodField()
    projection = serializers.SerializerMethodField()

    class Meta:
        model = Scenario
        fields = (
            "id", "business", "name",
            "sales_change_pct", "cost_change_pct", "savings_pct",
            "baseline", "projection",
            "created_at", "updated_at", "is_deleted",
        )
        read_only_fields = ("created_at", "updated_at", "is_deleted")
        extra_kwargs = {
            "sales_change_pct": {"min_value": -100},
            "cost_change_pct": {"min_value": -100},
            "savings_pct": {"max_value": 100},
        }

    def _baseline(self, obj):
        if not hasattr(obj, "_baseline_cache"):
            obj._baseline_cache = business_baseline(obj.business)
        return obj._baseline_cache

    def get_baseline(self, obj):
        return self._baseline(obj)

    def get_projection(self, obj):
        base = self._baseline(obj)
        return project(base, obj) if base else None