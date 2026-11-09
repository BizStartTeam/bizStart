from rest_framework.routers import DefaultRouter

from .views import BusinessViewSet, BudgetItemViewSet, TransactionViewSet, ScenarioViewSet

router = DefaultRouter()
router.register("businesses", BusinessViewSet, basename="business")
router.register("budget-items", BudgetItemViewSet, basename="budget-item")
router.register("transactions", TransactionViewSet, basename="transaction")
router.register("scenarios", ScenarioViewSet, basename="scenario")

urlpatterns = router.urls
