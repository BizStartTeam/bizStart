from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from rest_framework_simplejwt.tokens import RefreshToken
from .models import Business, BudgetItem, Transaction, Scenario
from .serializers import (
    BusinessSerializer,
    BudgetItemSerializer,
    TransactionSerializer,
    ScenarioSerializer,
)

from .serializers import RegisterSerializer
from django.utils.dateparse import parse_datetime

def sync_filter(view, qs):
    since = parse_datetime(view.request.query_params.get("updated_since", ""))
    if view.action == "list" and since:
        return qs.filter(updated_at__gt=since)
    return qs.filter(is_deleted=False)

class RegisterThrottle(AnonRateThrottle):
    rate = "30/hour"


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = (permissions.AllowAny,)
    throttle_classes = (RegisterThrottle,)

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response(
            {"refresh": str(refresh), "access": str(refresh.access_token)}, status=status.HTTP_201_CREATED,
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
        qs = Scenario.objects.filter(
            business__owner=self.request.user
        ).select_related("business")
        return sync_filter(self, qs)