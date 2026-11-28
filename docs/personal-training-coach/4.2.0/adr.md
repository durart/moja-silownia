# 4.2.0 — ADR register
Wszystkie proposed. Użytkownik zaakceptował plan audytu, nie formalne decyzje implementacyjne. Data 28.11.2026, baseline 9f4389c07182c194ae2a4361abb089f3a348b7e3.
| ID | Decyzja | Alternatywa odrzucona / przyczyna | Konsekwencja i weryfikacja |
|---|---|---|---|
| KB-01 | Jedna lokalna baza wiedzy | osobne profile dla atlasu i zamienników — DRY | jednoznaczne źródło, test kompletności |
| KB-02 | Anatomia oddzielona od objętości i fatigue | przeliczenie ról na istniejące wagi — nieuzasadnione | zachować liczbowe wyniki 4.1.4 bitowo/logicznie; test porównawczy |
| KB-03 | Stabilne ID, istniejące aliasy | nowe ID/łączenie historii — ryzyko utraty | odczytowa projekcja, test aliasów i odrębnych setów |
| KB-04 | Wersjonowane źródła i profile | opisy bez provenance — nieaudytowalne | statusy, rejestr ograniczeń, reproducible artifact |
| KB-05 | Brak migracji danych użytkownika | dopisywanie anatomy do każdego setu — zbędne | istniejące backupy, round-trip, rollback |
| KB-06 | Nieznane jawne, role warunkowe | zgadywanie z nazwy/EMG — fałszywa precyzja | unknown i ograniczenia, bez blokady ręcznego treningu |
| KB-07 | IPE 4.1.4 i metryki bez zmian | kompleksowa przebudowa w 4.2 — scope creep | snapshoty rekomendacji, rekordów, raportów |
| KB-08 | Offline static knowledge, pure resolver | backend/LLM, runtime research — koszt i niedeterministyczność | brak sieci i nowych zależności, service worker test |
| KB-09 | Istniejąca grafika i dziewięć grup | pełna nowa anatomia SVG — duża regresja | detal tekstowy, dostępność, brak zmian geometrii |
| KB-10 | Niezależne bramki wydania, staging first | publikacja bez odrębnej akceptacji — narusza 1.5 | pinned SHA, root tree guard, live browser, rollback |
| KB-11 | Role, aktywność, rodzaj oporu, jednostka, skurcz jako odrębne osie | jedna kategoria opisuje wszystko — błędy czasowe i asysty | validate contracts; bez nowej jednostki lub automatycznej konwersji |
| KB-12 | Agregaty funkcjonalne jawne, bez sumowania | jednoczesne liczenie rodzica i potomków — podwójne liczenie | etykiety i review; objętość w 4.7 osobny ADR |
## Otwarte rozstrzygnięcia
7 needs_review: seed-12/100 kąt kolana, seed-23 kąt ławki, seed-36 konkretna maszyna, seed-39 ruch biodra vs kręgosłupa, seed-68 konstrukcja maszyny, cali-21 opis hold vs jednostka reps. 53 conditional: ograniczenia widoczne, nie promować szczegółowości bez podstaw. Nie blokują dokumentacji; blokują nieuzasadnione twierdzenia. Jeśli brak nowych danych, pozostawić ogólny ruch i status needs_review; nie zmieniać jednostek. Re-review źródła i 50 węzłów przed implementacją. P2: przyszła definicja wag objętości, zmęczenia, zamienników i exact equipment identity — poza zakresem.

## Review disposition v0.2
All 12 ADR reviewed; recommendation conditional acceptance of scope, subject to user approval. KB-01/03/04/06/08/09/11/12 clarified by single canonical record, read-only local metadata, source validation, explicit module readiness, unknown fallback, opt-in card, contraction vs joint/unit and nonadditive aggregate display. KB-02/05/07/10 retained as hard non-regression and deployment gates. Two initial ambiguities seed-39 and seed-68 resolved intended movement via exact baseline technique, conditional actual execution. Five safe generic needs_review remain seed-12/23/36/100 and cali-21. Final matrix 103 anatomy_inference, 65 conditional, 5 needs_review. No formal acceptance on user's behalf; no deployment. See architecture-review.md for all 173 dispositions.
