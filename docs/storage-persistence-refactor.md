# Refaktoring 3/5: zapis i odzyskiwanie treningów

Zwykły zapis i jawne odzyskiwanie używają tego samego odczytu początkowego oraz kontroli jednej karty zapisującej. Dane są serializowane raz, a istniejąca polityka zapisuje i weryfikuje poprzednią kopię przed zmianą głównego zapisu. Nie zmieniono kluczy, formatu kopii, migracji ani interfejsu.

Kontrole przeglądarkowe obejmują awarię zapisu, zachowanie kopii, przywracanie danych, odświeżenie aktywnego treningu i blokadę zapisu w równoległej karcie.
