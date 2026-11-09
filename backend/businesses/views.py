from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from .models import Business, BudgetItem, Transaction, Scenario
from .serializers import (
    BusinessSerializer,
    BudgetItemSerializer,
    TransactionSerializer,
    ScenarioSerializer,
)


class ActiveOwnedModelViewSet(viewsets.ModelViewSet):
    permission_classes = (IsAuthenticated,)

    def perform_destroy(self, instance):
        instance.is_deleted = True
        instance.save(update_fields=("is_deleted", "updated_at"))


class BusinessViewSet(ActiveOwnedModelViewSet):
    serializer_class = BusinessSerializer

    def get_queryset(self):
        return Business.objects.filter(owner=self.request.user, is_deleted=False)

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)


class BudgetItemViewSet(ActiveOwnedModelViewSet):
    serializer_class = BudgetItemSerializer

    def get_queryset(self):
        return BudgetItem.objects.filter(
            business__owner=self.request.user,
            business__is_deleted=False,
            is_deleted=False,
        )


class TransactionViewSet(ActiveOwnedModelViewSet):
    serializer_class = TransactionSerializer

    def get_queryset(self):
        return Transaction.objects.filter(
            business__owner=self.request.user,
            business__is_deleted=False,
            is_deleted=False,
        )


class ScenarioViewSet(ActiveOwnedModelViewSet):
    serializer_class = ScenarioSerializer

    def get_queryset(self):
        return Scenario.objects.filter(
            business__owner=self.request.user,
            business__is_deleted=False,
            is_deleted=False,
        )
