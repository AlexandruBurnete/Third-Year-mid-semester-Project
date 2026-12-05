# Currency Converter: plan de proiect

## 1. Ideea inițială
**Problema:** o persoană vrea să convertească rapid o sumă și să știe din ce dată este cursul.
**Utilizatori:** studenți, călători, persoane care cumpără online în altă monedă.
**Obiective:** conversie corectă și clară, reutilizare ușoară a perechilor frecvente, funcționare bună pe mobil.
**De ce această idee:** scop restrâns, API gratuit fără cheie și exersare directă a formularelor, cererilor și persistenței.

## 2. Scop
**Obligatoriu:** sumă, monedă sursă și țintă; rezultat, curs și data efectivă; inversarea perechii; perechi favorite; istoric local; mesaj că ratele sunt informative și pot diferi de cele bancare.
**Opțional:** temă light/dark; grafic istoric.
**Lăsat intenționat pe dinafară:** autentificare, plăți, backend, comisioane bancare, criptomonede și metale.

## 3. Parcursul utilizatorului
1. Deschide aplicația (implicit EUR → RON).
2. Introduce suma, alege monedele și apasă "Convertește".
3. Vede rezultatul, cursul unitar și data cursului.
4. Inversează perechea sau o salvează la favorite.
5. Din Favorite deschide o pereche în convertor.
6. Din Istoric revede, reutilizează sau șterge calculele.

## 4. Structura aplicației
| Rută | Pagină | Responsabilitate |
|---|---|---|
| `/` | ConverterPage | Formular și rezultat; citește `?from=EUR&to=RON` |
| `/favorites` | FavoritesPage | Listare, deschidere, ștergere |
| `/history` | HistoryPage | Ultimele 10 calcule, golire |
| `*` | NotFoundPage | Mesaj și link către convertor |

```
src/
  api/frankfurter.js
  components/  AppLayout, ConverterForm, AmountField, CurrencySelect,
               SwapButton, ResultCard, FavoriteList, HistoryList,
               EmptyState, ErrorAlert, Disclaimer
  context/     PreferencesContext.jsx, preferencesReducer.js
  hooks/       useLocalStorage.js, useCurrencies.js, useExchangeRate.js
  pages/       ConverterPage, FavoritesPage, HistoryPage, NotFoundPage
  utils/       parseAmount.js, format.js
  theme.js, App.jsx, main.jsx
```

**Stare partajată:** `PreferencesContext` cu `useReducer` pentru favorite, istoric și ultima pereche. Acțiuni: `ADD_FAVORITE`, `REMOVE_FAVORITE`, `ADD_HISTORY`, `CLEAR_HISTORY`, `SET_LAST_PAIR`. Starea formularului rămâne locală.

## 5. Model de date
```js
// Favorit
{ id: "EUR-RON", from: "EUR", to: "RON" }

// Intrare în istoric (valorile sunt doar exemple)
{ id: "uuid", from: "EUR", to: "RON", amount: 100, rate: 5,
  result: 500, rateDate: "2026-12-04", createdAt: "2026-12-04T12:00:00Z" }
```
**Relații:** favoritele și istoricul folosesc codurile monedelor primite de la API. Istoricul păstrează cursul de la momentul calculului.

**Validare:**
- suma este obligatorie, număr finit, mai mare ca 0, maximum 1.000.000.000;
- se acceptă punct sau virgulă zecimală, fără separatori de mii, maximum 2 zecimale;
- monedele trebuie să existe în listă; aceeași monedă înseamnă curs 1;
- fără favorite duplicate; istoricul are maximum 10 intrări;
- datele invalide din `localStorage` sunt înlocuite cu valori implicite.

## 6. Sursa de date
API public [Frankfurter v2](https://frankfurter.dev/), fără cheie, deci fără `.env`.

| Cerere | Răspuns folosit |
|---|---|
| `GET https://api.frankfurter.dev/v2/currencies` | listă de `{ iso_code, name, symbol, type }`; păstrăm `type === "currency"` |
| `GET https://api.frankfurter.dev/v2/rate/EUR/RON` | `{ date, base, quote, rate }` |

Rezultat = sumă × `rate`. Rotunjirea se face doar la afișare (`Intl.NumberFormat`). Data afișată este `date` din răspuns, nu data calculatorului.

| Stare | Comportament |
|---|---|
| Încărcare | indicator de progres, buton dezactivat |
| Succes | card cu rezultat, curs și dată |
| Gol | îndemn la prima conversie; liste goale explicate |
| Eroare | mesaj clar și buton "Reîncearcă" (rețea, 404, 422, 503) |

Cererile vechi se anulează cu `AbortController`. Un rezultat vechi se ascunde când se schimbă suma sau perechea.

## 7. Interfață
```
Desktop și mobil (/)
+-------------------------------------+
| Currency Converter  Fav.   Istoric  |
+-------------------------------------+
| Suma     [ 100              ]       |
| Din      [ EUR v ]                  |
|             [ inversează ]          |
| În       [ RON v ]                  |
| [ Convertește ]  [ Salvează ]       |
|-------------------------------------|
| Rezultat, curs unitar, data cursului|
| Rate informative                    |
+-------------------------------------+
```
Pe ecrane `md` și mai mari, monedele și butonul de inversare stau pe același rând. Pe mobil sunt pe o coloană.

**Material UI:** AppBar, Container, Card, TextField, Autocomplete, Button, IconButton, List, Alert, CircularProgress, Snackbar, temă proprie cu `ThemeProvider`.

## 8. Accesibilitate
- etichete vizibile pentru toate câmpurile; `inputMode="decimal"`;
- trimitere cu Enter și navigare completă cu tastatura;
- `aria-label` pentru butoanele cu pictograme;
- un singur `h1` pe pagină, elemente `nav` și `main`;
- erori legate de câmp; rezultat anunțat prin `aria-live="polite"`;
- contrast minim 4,5:1 pentru text; informația nu depinde doar de culoare.

## 9. Plan de testare
- sume: gol, 0, negativ, text, `10,5`, `10.555`, valoare peste limită;
- inversare; aceeași monedă; schimbare rapidă a perechii;
- fără internet, apoi "Reîncearcă";
- favorite duplicate, ștergere, persistență după reîncărcare;
- a 11-a conversie elimină cea mai veche;
- `localStorage` corupt; rută inexistentă; parametri URL invalizi;
- lățime de 360 px; doar tastatura; `npm run build`.

## 10. Împărțirea sarcinilor (aprox. 24 h)
| Pas | Ore | Mesaj de commit propus |
|---|---|---|
| Plan | 2 | `Add initial project plan` |
| Setup Vite, MUI, temă, rute | 3 | `Set up routes and theme` |
| API și hooks | 3 | `Add Frankfurter API client and hooks` |
| Formular și validare | 4 | `Add converter form with validation` |
| Rezultat și stări | 2 | `Add rate result and request states` |
| Context, favorite, istoric | 4 | `Add favourites and recent history` |
| Responsive și accesibilitate | 3 | `Improve mobile layout and accessibility` |
| Testare, README, capturi | 3 | `Add README and completion evidence` |

## 11. Modificări în timpul dezvoltării
| Data | Decizia | Motivul |
|---|---|---|
| 2026-12-04 | Conversia se face la buton sau Enter (confirmat) | Control clar și cereri puține |
| 2026-12-04 | La inversare, rezultatul se ascunde până la o nouă trimitere | Cererile pornesc doar din formular |
| 2026-12-04 | Parametri URL invalizi: EUR → RON și un Alert explicativ | Utilizatorul află de ce s-a schimbat perechea |
| 2026-12-04 | Un calcul identic cu ultimul (pereche, sumă, curs, dată) actualizează doar ora | Evită duplicatele consecutive |
| 2026-12-04 | Dacă lista de monede nu se încarcă: formular dezactivat, eroare și "Reîncearcă"; favoritele și istoricul rămân accesibile | Fără listă de rezervă de întreținut |
| 2026-12-04 | Rută nouă `/settings` (SettingsPage): monede implicite și afișare cu 2 sau 4 zecimale, păstrate în Context și `localStorage` (acțiune `UPDATE_SETTINGS`) | Două preferințe utile, separate de convertor |
| 2026-12-04 | La pornire, parametrii URL au prioritate, apoi monedele implicite din setări; `SET_LAST_PAIR` nu mai este necesar | Evită două surse concurente pentru perechea inițială |
| 2026-12-04 | După funcțiile obligatorii și setări urmează doar finisarea; fără temă dark și grafic | Timp pentru testare și înțelegerea codului |
| 2026-12-04 | Interfață în engleză, format en-GB | Consecvență cu cerințele și numele monedelor din API |
| 2026-12-04 | Temă teal, font Roboto | Identitate vizuală proprie și text lizibil |
| 2026-12-05 | Buton de favorite mai vizibil, cu stea | Era greu de văzut și fusese pus în interiorul butonului Convert |
| 2026-12-05 | Ștergere individuală din istoric | Utilizatorul poate elimina doar calculele nedorite |
| 2026-12-05 | Favoritele se elimină doar din pagina Favourites | Evită ștergerea accidentală din Converter |
| 2026-12-05 | Setările se salvează imediat | Mai puțin cod și nimic de uitat |
| 2026-12-05 | Navigație 2x2 pe telefon | Toate linkurile rămân vizibile, fără meniu suplimentar |

## 12. Dovezi de finalizare
- [ ] Captură desktop
- [ ] Captură mobil
- [ ] Comparație scurtă între plan și rezultat
