# Etap 2: przypisanie serii do ćwiczenia i pozycji

Etap 2 zweryfikowano na podglądzie 4.7.8-alpha.1. Produkcja 4.7.8 przenosi tę samą logikę. Przenosi z HTML obliczanie pozycji zapisanych serii w aktywnym treningu. Logika zapisu, cofania, historii i rekomendacji pozostaje w dotychczasowych miejscach.

- W planie liczy się pozycja ćwiczenia po zamianach i pominięciach, a nie tylko identyfikator ćwiczenia. Dwa wystąpienia tego samego ćwiczenia nadal mają osobne serie.
- Trening dowolny i ćwiczenia dodatkowe zachowują własną numerację. Puste miejsce po cofnięciu serii nie zmienia numerów pozostałych.
- Moduł nie zmienia obiektów treningu. Zwraca ułożone serie i istniejące uzupełnienia brakujących indeksów. Aplikacja stosuje te uzupełnienia w pamięci w tym samym momencie co wcześniej. Bez nowej migracji i bez dodatkowego zapisu.
- Sprawdzamy dane starsze, powtórzony slot, zamiennik, dodatkowe ćwiczenie, zwykłe odświeżenie i odświeżenie bez sieci. Testy mobilne używają wyłącznie sztucznych danych.

Promocja produkcyjna zachowuje podgląd bez zmian. Test aktualizacji z 4.7.7 sprawdza istniejący trening, historię, kopię danych, pracę bez sieci i powrót do poprzedniej wersji.
