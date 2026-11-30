from django.contrib import admin
from django.db.models import IntegerField, OuterRef, Subquery, Sum
from django.db.models.functions import Coalesce
from django.utils import timezone
from django.utils.html import format_html

from .models import BudgetItem, Business, Scenario, Transaction


admin.site.site_header = "Biashangu"
admin.site.site_title = "Biashangu admin"
admin.site.index_title = "Hello!"


# --------------------------------------------------------------------------
# Wspólne: soft-delete (żeby klienci sync dowiedzieli się o usunięciu itd.)
# --------------------------------------------------------------------------
class StatusFilter(admin.SimpleListFilter):
    """Domyślnie pokazuje tylko aktywne rekordy; bez pozycji 'All' na starcie."""

    title = "status"
    parameter_name = "state"

    def lookups(self, request, model_admin):
        return (("active", "Active"), ("deleted", "Deleted"), ("all", "All"))

    def queryset(self, request, queryset):
        value = self.value()
        if value == "deleted":
            return queryset.filter(is_deleted=True)
        if value == "all":
            return queryset
        return queryset.filter(is_deleted=False)

    def choices(self, changelist):
        for lookup, title in self.lookup_choices:
            yield {
                "selected": (self.value() or "active") == lookup,
                "query_string": changelist.get_query_string({self.parameter_name: lookup}),
                "display": title,
            }


class SyncAdmin(admin.ModelAdmin):
    """Baza dla modeli dziedziczących po SyncModel."""

    list_per_page = 25
    actions = ["restore_selected"]

    class Media:  # motyw ładowany na stronach modeli, bez nadpisywania szablonów
        css = {"all": ("admin/css/biashangu.css",)}

    sync_readonly = ("id", "created_at", "updated_at")

    def get_readonly_fields(self, request, obj=None):
        return (*super().get_readonly_fields(request, obj), *self.sync_readonly)

    # "Delete" w adminie = soft delete. update() omija auto_now, więc
    # updated_at ustawiamy ręcznie - inaczej sync nie zobaczy zmiany.
    def delete_model(self, request, obj):
        obj.is_deleted = True
        obj.save()

    def delete_queryset(self, request, queryset):
        queryset.update(is_deleted=True, updated_at=timezone.now())

    @admin.action(description="Restore selected (undo delete)")
    def restore_selected(self, request, queryset):
        n = queryset.update(is_deleted=False, updated_at=timezone.now())
        self.message_user(request, f"Restored: {n}")

    @admin.display(description="Deleted", boolean=True, ordering="is_deleted")
    def deleted_icon(self, obj):
        return obj.is_deleted


def _sum_for_business(model, **filters):
    sub = (
        model.objects.filter(business=OuterRef("pk"), is_deleted=False, **filters)
        .order_by()
        .values("business")
        .annotate(total=Sum("amount"))
        .values("total")
    )
    return Coalesce(Subquery(sub, output_field=IntegerField()), 0)


def _money(value, currency):
    return f"{value:,} {currency}".replace(",", " ")


# --------------------------------------------------------------------------
# Inlines
# --------------------------------------------------------------------------
class BudgetItemInline(admin.TabularInline):
    model = BudgetItem
    extra = 0
    fields = ("name", "unit_price", "quantity", "amount", "is_deleted")
    show_change_link = True
    verbose_name = "thing I need"
    verbose_name_plural = "What I need (startup budget)"


class TransactionInline(admin.TabularInline):
    model = Transaction
    extra = 0
    fields = ("date", "kind", "amount", "category", "note", "is_deleted")
    ordering = ("-date",)
    show_change_link = True
    classes = ("collapse",)
    verbose_name_plural = "Money in / money out"


class ScenarioInline(admin.TabularInline):
    model = Scenario
    extra = 0
    fields = ("name", "sales_change_pct", "cost_change_pct", "savings_pct", "is_deleted")
    show_change_link = True
    classes = ("collapse",)
    verbose_name_plural = "What-if scenarios"


# --------------------------------------------------------------------------
# Business
# --------------------------------------------------------------------------
@admin.register(Business)
class BusinessAdmin(SyncAdmin):
    list_display = (
        "name", "category", "owner", "starting_capital_display",
        "startup_display", "income_display", "expense_display", "deleted_icon", "updated_at",
    )
    list_filter = (StatusFilter, "currency", "category")
    search_fields = ("name", "category", "customers", "owner__username", "owner__email")
    autocomplete_fields = ("owner",)
    date_hierarchy = "created_at"
    ordering = ("-created_at",)
    inlines = (BudgetItemInline, TransactionInline, ScenarioInline)
    fieldsets = (
        ("My business", {"fields": ("name", "category", "owner", "customers")}),
        ("Money", {"fields": ("currency", "starting_capital", "trading_days_per_month")}),
        ("Sync", {"fields": ("id", "is_deleted", "created_at", "updated_at"), "classes": ("collapse",)}),
    )

    def get_queryset(self, request):
        return super().get_queryset(request).select_related("owner").annotate(
            _startup=_sum_for_business(BudgetItem),
            _income=_sum_for_business(Transaction, kind=Transaction.Kind.INCOME),
            _expense=_sum_for_business(Transaction, kind=Transaction.Kind.EXPENSE),
        )

    @admin.display(description="Starting capital", ordering="starting_capital")
    def starting_capital_display(self, obj):
        return _money(obj.starting_capital, obj.currency)

    @admin.display(description="Startup needs", ordering="_startup")
    def startup_display(self, obj):
        enough = obj.starting_capital >= obj._startup
        label = "Enough" if enough else "Missing"
        cls = "bsh-in" if enough else "bsh-out"
        return format_html(
            '{} <span class="bsh-badge {}">{}</span>', _money(obj._startup, obj.currency), cls, label
        )

    @admin.display(description="Money in", ordering="_income")
    def income_display(self, obj):
        return _money(obj._income, obj.currency)

    @admin.display(description="Money out", ordering="_expense")
    def expense_display(self, obj):
        return _money(obj._expense, obj.currency)


# --------------------------------------------------------------------------
# BudgetItem
# --------------------------------------------------------------------------
@admin.register(BudgetItem)
class BudgetItemAdmin(SyncAdmin):
    list_display = ("name", "business", "unit_price", "quantity", "amount", "deleted_icon", "updated_at")
    list_filter = (StatusFilter, "business")
    search_fields = ("name", "business__name")
    autocomplete_fields = ("business",)
    ordering = ("business__name", "name")
    fieldsets = (
        ("Thing I need", {"fields": ("business", "name", ("unit_price", "quantity"), "amount")}),
        ("Sync", {"fields": ("id", "is_deleted", "created_at", "updated_at"), "classes": ("collapse",)}),
    )


# --------------------------------------------------------------------------
# Transaction
# --------------------------------------------------------------------------
@admin.register(Transaction)
class TransactionAdmin(SyncAdmin):
    list_display = ("date", "business", "kind_badge", "amount", "category", "note", "deleted_icon")
    list_filter = (StatusFilter, "kind", "date", "business")
    search_fields = ("note", "category", "business__name")
    autocomplete_fields = ("business",)
    date_hierarchy = "date"
    ordering = ("-date", "-created_at")
    radio_fields = {"kind": admin.HORIZONTAL}  # wybór zamiast wpisywania
    fieldsets = (
        ("Money in / money out", {"fields": ("business", "kind", "amount", "category", "date", "note")}),
        ("Sync", {"fields": ("id", "is_deleted", "created_at", "updated_at"), "classes": ("collapse",)}),
    )

    @admin.display(description="Kind", ordering="kind")
    def kind_badge(self, obj):
        cls = "bsh-in" if obj.kind == Transaction.Kind.INCOME else "bsh-out"
        return format_html('<span class="bsh-badge {}">{}</span>', cls, obj.get_kind_display())


# --------------------------------------------------------------------------
# Scenario
# --------------------------------------------------------------------------
@admin.register(Scenario)
class ScenarioAdmin(SyncAdmin):
    list_display = ("name", "business", "sales_change_pct", "cost_change_pct", "savings_pct", "deleted_icon")
    list_filter = (StatusFilter, "business")
    search_fields = ("name", "business__name")
    autocomplete_fields = ("business",)
    fieldsets = (
        ("What if...", {"fields": ("business", "name", ("sales_change_pct", "cost_change_pct", "savings_pct"))}),
        ("Sync", {"fields": ("id", "is_deleted", "created_at", "updated_at"), "classes": ("collapse",)}),
    )