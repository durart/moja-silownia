# Refaktoring 4/5: spójne aktualizacje i offline

Aktywny service worker otwiera tę samą wersję aplikacji, z którą zainstalował zasoby. Nie podmienia zapisanego HTML nowszą odpowiedzią serwera, zanim nowy pakiet jest gotowy. Nawigacja do dokumentacji i odrębne zakresy produkcji oraz testu pozostają niezależne.

Test sprawdza dokładne adresy cache dla odwołań HTML, istnienie plików oraz zachowanie starej wersji w trakcie publikacji. Kontrole przeglądarkowe nadal sprawdzają instalację, aktualizację, pracę offline i powrót do poprzedniego wydania bez utraty danych.
