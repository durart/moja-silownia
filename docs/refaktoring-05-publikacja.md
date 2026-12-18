# Refaktoring 5/5: przegląd starszych wydań i automatyzacji

## Zmieniono

W aktywnym workflow `staging-release.yml` jeden test aktualizacji i powrotu do wcześniejszej wersji zastępuje warunki przypisane do konkretnych historycznych wersji (4.7.2, 4.7.4, 4.7.6–4.7.13). Test pobiera dokładny commit poprzedniej produkcji wskazany przez `integrity.previousReleaseRef`. Brak wersji w archiwum lub wskazanie tej samej wersji kończy test błędem. Przy kolejnym wydaniu nie trzeba dodawać osobnego kroku YAML.

Aktualizacja i powrót w podglądzie nadal mają niezależną kontrolę. Bez zmian pozostają testy funkcjonalne, pełne porównanie zasobów, osobne dane podglądu i produkcji oraz publikacja przez Pages.

## Zachowano

- `/preview/` to aktywny podgląd. `/preview-390/` i pozostałe ścieżki archiwalne (w tym `backup/`) pozostają dostępne. Nie ustalono, czy ktoś korzysta z tych adresów, więc niczego nie wyłączono.
- Piętnaście historycznych workflow uruchamianych jedynie na wybranych gałęziach wydań od 4.1.4 do 4.6.1 nadal ma istniejące gałęzie docelowe. Nie usunięto ich ani gałęzi. Automaty uruchamiane ręcznie i testy otwartych PR również pozostają aktywne.
- Uproszczono wyłącznie powielone, zależne od numeru wydania kroki testu aktualizacji produkcji. Poprzednią konfigurację można odtworzyć z historii Git.
