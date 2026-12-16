# K-Pop Liar's Party — Online Multiplayer

## Patakbuhin (local test)
```
cd server
npm install
npm start          # http://localhost:8080
```
Buksan ang `http://localhost:8080` sa dalawang browser/phone (parehong WiFi: gamitin ang IP ng PC mo).
- Host: Play → Host → lalabas ang Room panel (code, seats, Start).
- Kalaban: Join → ilagay ang 4-letter code → Join.
- Ang mga bakanteng upuan ay bots pagka-Start.

## Para sa APK
Sa `index.html`, bago ang `<script src="js/online.js">`, idagdag:
`<script>window.KPL_SERVER = "wss://iyong-server.onrender.com";</script>`
(I-host ang `server/` sa Render / Fly.io / VPS. Kailangan ng wss:// kapag https.)

## Ano ang nandito
- Server-authoritative: server ang nagbabalasa, nagche-check ng LIAR at wires; ang bawat player ay hand lang niya ang natatanggap.
- Disconnect: auto-play (bot logic) ang upuan mo; pagbalik mo (auto-reconnect) buo ulit ang mesa at bumabalik ang kontrol.
- Timer: 20s bawat turn, auto-play kapag naubos.
- Rematch (host), room code + Share invite, quick chat (💬), emotes na nakikita ng lahat, ping at "Reconnecting…" banner.
- `server/test-sim.js`: simulation ng 3 tao + 2 bots na may disconnect/resume (`PORT=8080 node test-sim.js` habang tumatakbo ang server).

## Hindi pa nasubukan / alam na limitasyon
- Ang client (online.js) ay hindi pa nasubukan sa totoong browser/phone, kailangan ng playtest.
- Ang Room panel ay simpleng overlay, hindi pa tugma sa art ng menu.
- Pause button ay hindi nagpapahinto sa online game.
- Host migration: kung umalis ang host, ang susunod na tao ang nagiging host (walang P2P kaya hindi namamatay ang room).

## APK gamit ang GitHub Actions (libre)
1. I-push ang buong folder na ito sa isang GitHub repo (kasama ang `.github/`).
2. Repo → Settings → Secrets and variables → Actions → tab na **Variables** → New repository variable:
   Name: `KPL_SERVER`  Value: `wss://iyong-app.onrender.com` (ang Render URL, palitan ang https:// ng wss://)
3. Repo → Actions → "Build APK" → Run workflow. Maghintay ng ~5-10 minuto.
4. Buksan ang natapos na run → Artifacts → **KPL-apk** → i-download, i-unzip, ipasa ang `app-debug.apk` sa phone at i-install
   (payagan ang "Install unknown apps").
Debug APK ito: gumagana para sa pagbibigay sa mga kaibigan, hindi para sa Play Store.

## 2D Characters
- Ang mga character ay 2D art na (nasa `js/chars.js`, WebP base64). `KPL_SPR` = sa loob ng laro, `KPL_AV` = pang-menu.
- Para palitan ang art: i-edit lang ang entry ng `kind` sa `chars.js` (512x512, transparent, nakaupo ang character sa ilalim).
- Sa `game.js`, `SPR_CFG` ang laki/pwesto (H = laki, Y/Z = taas/lalim, FAN_Y/FAN_Z = pwesto ng hawak na baraha).

## ALT+TAB / Home / Back: manatiling sync (bago)
**Dahilan ng delay dati:** kapag nasa ibang tab (o nasa background ang app), HUMIHINTO ang lahat ng animation ng browser (requestAnimationFrame), pero tuloy ang server. Pagbalik mo, kailangan mong "panoorin" isa-isa ang lahat ng nakaraang animation, kaya laging nahuhuli ka, at hinihintay ka pa ng iba ng ilang segundo sa bawat hakbang.

**Ngayon:**
1. Pag-hide ng tab / pag-background ng app → `away` sa server. Hindi ka na hihintayin ng iba (hindi na kailangan ang ack mo).
2. Kung turn mo o bomba mo ang pinipili: 6s grace, saka auto-play / auto-cut (kapag 30s+ ka nang wala: 1.2s na lang). Kung bumalik ka sa loob ng 6s, **sa iyo pa rin ang turn**.
3. Pagbalik (kung lampas 1.2s ang nawala): `sync` → bibigyan ka ng server ng **snapshot** ng buong mesa (kamay mo, kamay ng iba, wires, target, kaninong turn, may bombang pinipili) at itatayo ulit, hindi na ipapanood ang mga lumipas.
4. Patay na socket (nag-iba ang wifi/data, natulog ang phone): may watchdog. Kapag walang sagot sa `sync` sa loob ng 3.5s o walang `pong` sa 25s, kusang magre-reconnect at mag-resume.
5. Naayos din: ang `turn` na dumarating kasabay ng snapshot ay hindi na nabubura (dati puwedeng mawala kaya hindi mo alam na turn mo).

**Limitasyon:** kung ikaw ang may bomba at bumalik ka sa gitna ng pagpili ng wire pagkatapos mag-sync, awtomatikong puputulin ang wire para hindi maghintay ang lahat (hindi na maibabalik ang minigame).

**Test (server):** `PORT=8111 node server.js` tapos sa ibang terminal `PORT=8111 node test-away.js` (isang player na "frozen tab") at `PORT=8111 node test-back.js` (mabilis na alt-tab at sync).
