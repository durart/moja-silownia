# Etap 2: przypisanie serii do ćwiczenia i pozycji

Kandydat 4.7.8-alpha.1 dotyczy tylko podglądu. Przenosi z HTML obliczanie pozycji zapisanych serii w aktywnym treningu. Logika zapisu, cofania, historii i rekomendacji pozostaje w dotychczasowych miejscach.

- W planie liczy się pozycja ćwiczenia po zamianach i pominięciach, a nie tylko identyfikator ćwiczenia. Dwa wystąpienia tego samego ćwiczenia nadal mają osobne serie.
- Trening dowolny i ćwiczenia dodatkowe zachowują własną numerację. Puste miejsce po cofnięciu serii nie zmienia numerów pozostałych.
- Moduł nie zmienia obiektów treningu. Zwraca ułożone serie i istniejące uzupełnienia brakujących indeksów. Aplikacja stosuje te uzupełnienia w pamięci w tym samym momencie co wcześniej. Bez nowej migracji i bez dodatkowego zapisu.
- Sprawdzamy dane starsze, powtórzony slot, zamiennik, dodatkowe ćwiczenie, zwykłe odświeżenie i odświeżenie bez sieci. Testy mobilne używają wyłącznie sztucznych danych.

Po zatwierdzeniu zakresu publikować wyłącznie na teście. To nie jest wdrożenie.
