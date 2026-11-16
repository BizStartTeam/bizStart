from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Business, BudgetItem


class BusinessApiTests(APITestCase):
    def setUp(self):
        user_model = get_user_model()
        self.owner = user_model.objects.create_user(username="owner", password="test-pass")
        self.other_owner = user_model.objects.create_user(username="other", password="test-pass")
        self.client.force_authenticate(self.owner)

    def test_owner_can_create_and_list_all_business_records(self):
        business_response = self.client.post(
            reverse("business-list"),
            {"name": "Green Market", "category": "vegetable stall", "currency": "KES"},
            format="json",
        )
        self.assertEqual(business_response.status_code, status.HTTP_201_CREATED)
        business_id = business_response.data["id"]
        self.assertEqual(business_response.data["owner"], self.owner.pk)

        budget_response = self.client.post(
            reverse("budget-item-list"),
            {"business": business_id, "name": "Opening stock", "amount": 5000},
            format="json",
        )
        self.assertEqual(budget_response.status_code, status.HTTP_201_CREATED)

        transaction_response = self.client.post(
            reverse("transaction-list"),
            {
                "business": business_id,
                "kind": "income",
                "amount": 1200,
                "category": "sales",
                "date": "2026-11-09",
            },
            format="json",
        )
        self.assertEqual(transaction_response.status_code, status.HTTP_201_CREATED)

        scenario_response = self.client.post(
            reverse("scenario-list"),
            {"business": business_id, "name": "Rainy day", "sales_change_pct": -10},
            format="json",
        )
        self.assertEqual(scenario_response.status_code, status.HTTP_201_CREATED)

        self.assertEqual(len(self.client.get(reverse("business-list")).data), 1)
        self.assertEqual(len(self.client.get(reverse("budget-item-list")).data), 1)
        self.assertEqual(len(self.client.get(reverse("transaction-list")).data), 1)
        self.assertEqual(len(self.client.get(reverse("scenario-list")).data), 1)

        update_response = self.client.patch(
            reverse("business-detail", args=(business_id,)),
            {"name": "Green Market Stall"},
            format="json",
        )
        self.assertEqual(update_response.status_code, status.HTTP_200_OK)
        self.assertEqual(update_response.data["name"], "Green Market Stall")

    def test_records_are_scoped_to_the_authenticated_owner(self):
        another_business = Business.objects.create(
            owner=self.other_owner,
            name="Other Stall",
            category="vegetable stall",
        )
        another_item = BudgetItem.objects.create(
            business=another_business,
            name="Private stock",
            amount=1000,
        )

        self.assertEqual(len(self.client.get(reverse("business-list")).data), 0)
        self.assertEqual(len(self.client.get(reverse("budget-item-list")).data), 0)
        self.assertEqual(
            self.client.get(
                reverse("budget-item-detail", args=(another_item.pk,))
            ).status_code,
            status.HTTP_404_NOT_FOUND,
        )
        self.assertEqual(
            self.client.post(
                reverse("budget-item-list"),
                {"business": str(another_business.pk), "name": "Not mine", "amount": 1},
                format="json",
            ).status_code,
            status.HTTP_400_BAD_REQUEST,
        )

    def test_delete_soft_deletes_a_record(self):
        business = Business.objects.create(
            owner=self.owner,
            name="Green Market",
            category="vegetable stall",
        )
        item = BudgetItem.objects.create(business=business, name="Stock", amount=1000)

        response = self.client.delete(reverse("budget-item-detail", args=(item.pk,)))

        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        item.refresh_from_db()
        self.assertTrue(item.is_deleted)
        self.assertEqual(len(self.client.get(reverse("budget-item-list")).data), 0)

    def test_api_requires_authentication(self):
        self.client.force_authenticate(user=None)

        response = self.client.get(reverse("business-list"))

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_jwt_token_can_authenticate_api_requests(self):
        response = self.client.post(
            reverse("token_obtain_pair"),
            {"username": "owner", "password": "test-pass"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.client.force_authenticate(user=None)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {response.data['access']}")
        business_response = self.client.get(reverse("business-list"))

        self.assertEqual(business_response.status_code, status.HTTP_200_OK)
