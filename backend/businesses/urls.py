from rest_framework.routers import DefaultRouter
from django.urls import path, include
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from .views import BusinessViewSet, BudgetItemViewSet, TransactionViewSet, ScenarioViewSet, RegisterView

router = DefaultRouter()
router.register("businesses", BusinessViewSet, basename="business")
router.register("budget-items", BudgetItemViewSet, basename="budget-item")
router.register("transactions", TransactionViewSet, basename="transaction")
router.register("scenarios", ScenarioViewSet, basename="scenario")

urlpatterns = [
    path("auth/register/", RegisterView.as_view()),
    path("auth/login/", TokenObtainPairView.as_view()),
    path("auth/refresh/", TokenRefreshView.as_view()),
    path("", include(router.urls)),
]
