# Market Watchlist — widget na iPhone'a

Widget giełdowy na ekran główny i ekran blokady iPhone'a, działający w aplikacji Claude (iOS 26.4 lub nowszy). Pokazuje bieżące ceny akcji i ETF-ów, dzienną zmianę, mini-wykresy oraz największe wzrosty i spadki dnia. Nie jest powiązany z żadnym brokerem.

![Podgląd — tryb jasny](docs/podglad-jasny.png)

## Co pokazuje

- **Przegląd rynku:** S&P 500, Nasdaq, Anthropic (ANT) i NVIDIA (NVDA): cena i zmiana w %.
- **Watchlista:** każda spółka ma kolorową ikonę z pierwszą literą tickera, nazwę, mini-wykres dnia, cenę oraz zmianę w dolarach i w %. Wzrosty są zielone, spadki czerwone.
- **Top gainers / Top losers:** 4 największe wzrosty i spadki dnia ze strzałką trendu.
- **Status notowań:**
  - `Real-time` / `Live`: cena młodsza niż 3 minuty,
  - `Delayed`: cena starsza niż 3 minuty w trakcie sesji,
  - `Closed`: giełda zamknięta,

  zawsze z godziną ostatniej ceny.

Ceny pochodzą wyłącznie z odpowiedzi API, widget niczego nie zgaduje. Jeśli danych brak, pokazuje „–” albo „Getting quotes”.

## Rozmiary

| Rozmiar | Zawartość |
|---|---|
| Mały | jedna pozycja na stronę (strzałki przełączają): ikona, ticker, wykres, cena, zmiana |
| Średni | 2 pozycje na stronę + przycisk odświeżania |
| Duży | przegląd rynku (4 kolumny) + 4 pozycje watchlisty na stronę, wzrosty/spadki na kolejnych stronach |
| Bardzo duży (iPad) | to co duży + przycisk **Edit** do dodawania/usuwania spółek + blok Top gainers / losers |
| Ekran blokady | S&P 500: zmiana w % (okrągły), cena i zmiana (prostokątny), jedna linia (inline) |

## Skąd są dane

Darmowe API Yahoo Finance (`query1.finance.yahoo.com`), bez klucza i bez konta:

- `/v7/finance/spark`: ceny i wykres dnia dla wszystkich symboli jednym zapytaniem,
- `/v8/finance/chart/{symbol}`: zapasowe źródło, gdy zbiorcze zapytanie zawiedzie (osobne zapytanie na spółkę),
- `/v1/finance/screener/predefined/saved?scrIds=day_gainers` / `day_losers`: największe wzrosty i spadki.

Każde zapytanie ma dopisany parametr `&_=<minuta>` i nagłówek `Cache-Control: no-cache`, żeby telefon ani serwer nie zwracały starej odpowiedzi z pamięci podręcznej.

## Odświeżanie

- **Automatyczne:** widget prosi iOS o odświeżenie co 15 minut (`refreshMinutes: 15`). To iOS decyduje, kiedy faktycznie to zrobi, w praktyce co 15–60 minut. W trybie niskiego zasilania odświeżanie bywa wstrzymane.
- **Ręczne:** strzałka ↻ w prawym górnym rogu (od rozmiaru średniego wzwyż) pobiera dane od razu.
- **Między pobraniami:** co 5 minut widget przelicza status (np. przejście z `Real-time` na `Delayed` albo `Closed`).

## Pliki

| Plik | Co to jest |
|---|---|
| `widget.js` | cały kod widgetu: pobieranie danych, wygląd każdego rozmiaru, akcje przycisków |
| `widget.json` | ustawienia: nazwa, opis, dozwolony host (`query1.finance.yahoo.com`), opis wyglądu |
| `docs/` | podglądy widgetu w trybie jasnym i ciemnym |

## Jak zmienić listę spółek

**Na iPadzie (rozmiar bardzo duży):** stuknij **Edit** i dodawaj (+) albo usuwaj (✓) spółki. Maksymalnie 16.

**W kodzie** (`widget.js`, na górze pliku):

```js
const OVERVIEW = [["^GSPC", "S&P 500"], ["^IXIC", "Nasdaq"], ["ANT", "Anthropic"], ["NVDA", "NVIDIA"]];
const START = ["AAPL", "MSFT", "AMZN", "GOOGL", "TSLA", "SPY", "QQQ"];
```

- `OVERVIEW`: cztery pozycje przeglądu rynku: symbol z Yahoo i wyświetlana nazwa,
- `START`: początkowa watchlista,
- `CATALOG`: popularne spółki i ETF-y proponowane w trybie Edit.

Symbole muszą być w formacie Yahoo Finance: spółki z GPW mają końcówkę `.WA` (np. `CDR.WA`, `XTB.WA`), indeksy zaczynają się od `^`.

> Uwaga: zmiana `START` w kodzie nie nadpisze listy, którą widget już ma zapisaną. Działa tylko po świeżym dodaniu widgetu.

## Jak odtworzyć widget z tej kopii

1. Otwórz nową rozmowę w aplikacji Claude na iPhonie.
2. Wklej zawartość `widget.js` i `widget.json` i napisz: *„Odtwórz ten widget na iPhone'a z tych plików”*.
3. Dodaj widget na ekran główny: przytrzymaj ekran → Edytuj → Dodaj widżet → Claude → „Widgets”, potem wybierz *Market Watchlist* (przytrzymaj widget → Edytuj widżet).
4. Zezwól na dostęp do `query1.finance.yahoo.com`, jeśli karta widgetu o to poprosi.

## Wygląd

Styl „Badge board”: jasny fiolet (tryb ciemny: śliwkowy), zaokrąglona czcionka, monogramy spółek w stałych kolorach wyliczanych z tickera. Prawdziwe logotypy firm nie są używane.

![Podgląd — tryb ciemny](docs/podglad-ciemny.png)
