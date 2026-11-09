from rest_framework import serializers

from .models import Business, BudgetItem, Transaction, Scenario


class BusinessSerializer(serializers.ModelSerializer):
    class Meta:
        model = Business
        fields = (
            "id",
            "owner",
            "name",
            "category",
            "customers",
            "trading_days_per_month",
            "currency",
            "created_at",
            "updated_at",
            "is_deleted",
        )
        read_only_fields = ("id", "owner", "created_at", "updated_at", "is_deleted")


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
    class Meta:
        model = Scenario
        fields = (
            "id",
            "business",
            "name",
            "sales_change_pct",
            "cost_change_pct",
            "savings_pct",
            "created_at",
            "updated_at",
            "is_deleted",
        )
        read_only_fields = ("id", "created_at", "updated_at", "is_deleted")
