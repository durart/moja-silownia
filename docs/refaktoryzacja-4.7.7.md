# Moja Siłownia: audyt refaktoryzacji po 4.7.6

Punkt odniesienia: `975f9936a3d52515109975e9091c4969126a46d4`. Ocena wartości: 5 = zmiana, która najbardziej ogranicza kolejne regresje; 1 = mały zysk. Ryzyko oznacza możliwość zmiany zachowania, nie przewidywany czas pracy. Priorytet bierze pod uwagę i wartość, i możliwość sprawdzenia zmiany przed wdrożeniem.

| Kolejność | Obszar | Wartość | Ryzyko | Ustalenie i zakres |
|---|---|---:|---|---|
| 1 | Wybór ćwiczeń i historii | 4/5 | Niskie | `index.html` ładował selektory asynchronicznie, ale miał też własne kopie reguł. Ten sam wybór musiał działać przed załadowaniem modułu i po nim. W kandydacie testowym jedna implementacja działa od uruchomienia aplikacji, również offline. |
| 2 | Cykl treningu poza HTML | 5/5 | Średnie | Produkcyjny `index.html` ma 1367 linii, ok. 272 KiB i łączy ekran z rozpoczęciem treningu, zapisem serii i kończeniem sesji. Wydzielać po jednym przepływie: identyfikacja i kolejność serii → początek/koniec treningu → wyświetlanie. Na razie zachować dotychczasowe wejścia UI. |
| 3 | Podpowiedź: dane → decyzja → tekst | 5/5 | Średnie/wysokie | `trainer-preparation.js` i `intelligent-progression-history.js` wywołują selekcję historii sprzętu na różnych poziomach. Widok weryfikuje potem dopasowanie do aktualnego szkicu. Rozdzielić zbieranie dowodów, decyzję i prezentację, bez mechanicznego usuwania blokad. |
| 4 | Jeden przepływ odzyskiwania i zapisu | 5/5 | Wysokie | `recoverActiveWorkout` ma ścieżkę w HTML i w `modules/state-core.js`. Cofanie nieudanego zapisu obsługują m.in. `commitWorkoutMutation` i `saveExtraMutation`; nie mają tego samego zakresu. Najpierw testy kontraktu, dopiero potem wspólny kod. Nie zmieniać kluczy, formatu kopii, blokady wielu kart ani migracji w tym samym etapie. |
| 5 | Spójne wydania i offline | 4/5 | Średnie | HTML, lista w service workerze i oczekiwania testów powtarzają wersje plików. Dodać sprawdzanie zgodności wspólnego wykazu przed rozważeniem generowania obu zestawów. Zachować osobne cache i dane oraz porównanie plików z zatwierdzonymi wersjami. |
| 6 | Stary podgląd i workflow | 3/5 | Niskie dla audytu; wyższe dla usuwania | Repo zawiera 37 definicji GitHub Actions i 312 plików pod `preview-390/`. Najpierw inwentaryzacja aktywnych kontroli i odnośników. Niczego nie usuwać bez sprawdzenia użycia. |

## Zrobione w kandydacie 4.7.7-alpha.1

Usunięto cztery kopie reguł z testowego `index.html`: odczyt ostatnich serii, normalizację dodatkowych ćwiczeń, ustalenie efektywnej listy po zamianach oraz ustalenie przyczyny odmowy dodania ćwiczenia. Testowy HTML ładuje jeden moduł przed inicjalizacją stanu. Ten sam URL pliku jest zapisany w cache offline. Nie zmieniono rekomendowanego obciążenia, zapisu/importu treningów, schematu danych ani produkcji. Bez odnowienia całego interfejsu i bez nowego frameworka.

## Warunki kolejnych etapów

- Na telefonie: trening planowy, dowolny, zastąpione i dodatkowe ćwiczenie, restart w trakcie treningu oraz zapis offline.
- Podpowiedzi: ta sama maszyna między planami, inny sprzęt, 3→2 serie, regeneracja, niepełna historia i edycja szkicu. Te same dane wejściowe powinny dawać te same decyzje.
- Stan: stara kopia JSON, nieudany zapis, równoległa karta, odświeżenie w trakcie treningu oraz powrót do poprzedniego wydania. Podgląd ma nie dotykać danych produkcyjnych.

Nie uzależniać całej refaktoryzacji od jednego dużego PR. Wdrażać i sprawdzać każdy etap osobno.
