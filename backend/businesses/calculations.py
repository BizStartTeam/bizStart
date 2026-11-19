from datetime import timedelta

from django.db.models import Count, Q, Sum
from django.utils import timezone

from .models import Transaction

WINDOW_DAYS = 30


def business_baseline(business):
    since = timezone.localdate() - timedelta(days=WINDOW_DAYS)
    agg = Transaction.objects.filter(
        business=business, is_deleted=False, date__gte=since
    ).aggregate(
        income=Sum("amount", filter=Q(kind=Transaction.Kind.INCOME)),
        expense=Sum("amount", filter=Q(kind=Transaction.Kind.EXPENSE)),
        days=Count("date", distinct=True),
    )
    if not agg["days"]:
        return None
    n = business.trading_days_per_month
    revenue = round((agg["income"] or 0) / agg["days"] * n)
    costs = round((agg["expense"] or 0) / agg["days"] * n)
    return {"revenue": revenue, "costs": costs, "profit": revenue - costs}


def project(baseline, scenario):
    revenue = round(baseline["revenue"] * (100 + scenario.sales_change_pct) / 100)
    costs = round(baseline["costs"] * (100 + scenario.cost_change_pct) / 100)
    profit = revenue - costs
    savings = round(max(profit, 0) * scenario.savings_pct / 100)
    return {"revenue": revenue, "costs": costs, "profit": profit, "savings": savings}