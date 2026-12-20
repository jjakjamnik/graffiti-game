# Graffiti Game

Pierwszy fundament projektu gry FPP w klimacie polskiego osiedla z końca lat 90.

## Etap 1 — prototyp poruszania się

- Three.js + JavaScript + Vite.
- Widok pierwszoosobowy i sterowanie myszą.
- WASD, sprint i podstawowe kolizje.
- Prosta scena testowa z terenem, drogami, trawnikami i bryłami budynków.
- Architektura przygotowana pod osobne obiekty i dane mapy.

Na tym etapie nie ma jeszcze graffiti, NPC, ekwipunku ani właściwego modelu miasta.

## Uruchomienie na Windows

Wymagany Node.js (wersja LTS).

```bash
npm install
npm run dev
```

Następnie otwórz adres lokalny podany przez Vite w przeglądarce.

## Sterowanie

- WASD — ruch
- Mysz — rozglądanie się (kliknij „Wejdź do gry”)
- Shift — sprint
- Esc — zwolnienie kursora

## Struktura

Kod gry znajduje się w `src/`, ustawienia w `src/config.js`, a dane testowej mapy w `maps/`. Modele i tekstury będą trafiać do osobnych katalogów w `assets/`.

Każdy większy etap będzie rozwijany osobno, z zachowaniem modułowej struktury.
