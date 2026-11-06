# Specyfikacja Wymagań Projektu

## 1. User Stories (Historie Użytkownika)

*Szablon i przykład dodawania funkcji z perspektywy klienta. Kolejne User Stories można dopisywać poniżej.*

**User Story 1: Zapis utargu offline**
> **Jako** sprzedawca warzyw,
> **chcę** móc zapisać dzisiejszy utarg będąc na targu bez dostępu do Wi-Fi,
> **aby** nie zapomnieć kwoty przed powrotem do domu.

**Kryteria Akceptacji (DoD - Definition of Done):**
- [ ] Aplikacja pozwala otworzyć formularz przychodu w trybie offline.
- [ ] Dane zapisują się natychmiast w lokalnej bazie (IndexedDB/Dexie).
- [ ] Na liście transakcji pojawia się nowa pozycja z szarą ikoną chmurki (oznaczającą brak synchronizacji).
- [ ] Próba zapisu bez podania kwoty zwraca błąd walidacji w języku suahili/angielskim.

---

## 2. Wymagania Funkcjonalne (FR - Perspektywa Systemu)

- **FR1 (Synchronizacja):** Jeśli w lokalnej kolejce (Dexie) znajdują się niezsynchronizowane rekordy, aplikacja kliencka po wykryciu zdarzenia `window.addEventListener('online')` automatycznie inicjuje wysyłkę formatu JSON na endpoint `/api/sync/` w Django REST.
- **FR2 (Rozwiązywanie konfliktów):** W przypadku edycji tego samego rekordu na dwóch urządzeniach, backend (PostgreSQL) przyjmuje wersję z nowszym `updated_at` wygenerowanym po stronie klienta.
- **FR3 (Kategoryzacja):** Formularz dodawania wydatku musi wymusić na użytkowniku wybór jednej z zamkniętej listy kategorii: *Wkład własny, Wypłata prywatna, Pożyczka, Koszt operacyjny*.
- **FR4 (Chatbot AI):** Po zadaniu pytania przez użytkownika, system wysyła prompt do API OpenRouter, dołączając w ukrytym kontekście (system prompt) obecne saldo biznesu użytkownika, aby porada była spersonalizowana.

---

## 3. Wymagania Niefunkcjonalne (NFR - Ograniczenia i Jakość)

- **NFR1 (Rozmiar):** Inicjalny payload aplikacji PWA (HTML, JS, CSS z Vite) nie może przekroczyć 3 MB po kompresji gzip/Brotli, aby aplikacja ładowała się szybko na połączeniach 3G.
- **NFR2 (UI/UX):** Aplikacja musi natywnie wspierać systemowy tryb ciemny (Dark Mode), wymuszając czarne tło (`#000000`) dla ekranów OLED/AMOLED, a obliczenia w tle (np. AI) muszą być offloadowane na serwer, a nie na procesor telefonu.
- **NFR3 (Dostępność):** Po pierwszym załadowaniu aplikacji PWA (gdy Service Workers pobiorą zasoby), aplikacja musi uruchomić się w pełni funkcjonalnie (odczyt/zapis IndexedDB) w trybie samolotowym w czasie poniżej 2 sekund.
- **NFR4 (Bezpieczeństwo API):** Komunikacja z endpointami Django musi być zabezpieczona tokenami (np. JWT), a przesył i przechowywanie zapytań do OpenRouter API musi odbywać się wyłącznie po stronie backendu, aby zapobiec wyciekowi klucza API firmy.
