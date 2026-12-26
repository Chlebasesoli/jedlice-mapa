# Myslivecká mapa Jedlice

Porostní mapa honitby Jedlice s naháňkou a 3D pohledem na leče: https://chlebasesoli.github.io/jedlice-mapa/

Samostatná aplikace. Kód nesdílí s repozitářem `honitba-jedlice`, používá jen stejné členské účty.

**Repozitář je veřejný.** Zařízení, slaniska, úlovky, kryty a naháňky jsou proto jen zašifrované v `data.enc.json`. Klíč je v databázi v dokumentu `nastaveni/porostni-mapa` a dostanou ho jen schválení členové. Klíč ani rozšifrovaná data sem nikdy neukládejte. Data se rozbalí a zabalí skriptem `nastroje/data.py`, po odeslání do `main` se změna sama objeví na webu.

- `index.html` mapa, `v3d.js` pohled na leče ve 3D, `brana.js` a `standalone.js` přihlášení, `sw.js` offline režim
- `b/` obrazové podklady, `data.json` veřejné vrstvy

Zdroje: ČÚZK (terén, letecký snímek, cesty, voda), Lesy ČR a Národní lesnický institut (porosty), ÚHÚL (hranice honitby, orientační).
