# Myslivecká mapa Jedlice

Porostní mapa honitby Jedlice s naháňkou a 3D pohledem na leče: https://chlebasesoli.github.io/jedlice-mapa/

Samostatná aplikace. Kód nesdílí s repozitářem `honitba-jedlice`, používá jen stejné členské účty.

**Do repozitáře nepatří** zařízení, slaniska, úlovky, kryty ani naháňky. Jsou v databázi v dokumentu `nastaveni/porostni-mapa` a vidí je jen schválení členové. Nahrává je člen s právem upravovat na `/#nahrat` ze souboru `jedlice-data.json`.

- `index.html` mapa, `v3d.js` pohled na leče ve 3D, `brana.js` a `standalone.js` přihlášení, `sw.js` offline režim
- `b/` obrazové podklady, `data.json` veřejné vrstvy

Zdroje: ČÚZK (terén, letecký snímek, cesty, voda), Lesy ČR a Národní lesnický institut (porosty), ÚHÚL (hranice honitby, orientační).
