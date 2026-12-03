<p align="center">
  <a href="https://noyaadivi.github.io/busly/"><img src="docs/readme/banner-en.svg" width="100%" alt="Busly: when does my bus come, really? Real-time arrivals and leave-now alerts from Israel's open transit data"></a>
</p>

<p align="center"><a href="README.he.md"><img src="docs/readme/lang-he.svg" height="44" alt="לגרסה בעברית"></a></p>

<p align="center">
  <a href="https://noyaadivi.github.io/busly/"><img src="https://img.shields.io/badge/Open_the_live_app-FBD5E0?style=for-the-badge&logo=googlechrome&logoColor=A03A5C" alt="Open the live app"></a>
  <a href="https://noyaadivi.github.io/busly/#/stop/demo"><img src="https://img.shields.io/badge/Demo-FFD5C9?style=for-the-badge&logo=sparkfun&logoColor=A8483A" alt="Demo"></a>
  <a href="#run"><img src="https://img.shields.io/badge/Run_locally-D9F3E7?style=for-the-badge&logo=github&logoColor=1F7350" alt="Run locally"></a>
  <a href="#how"><img src="https://img.shields.io/badge/How_it_works-DAD5FF?style=for-the-badge&logo=databricks&logoColor=5548C8" alt="How it works"></a>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/github/license/NoyaAdivi/busly?color=DAD5FF&labelColor=5548C8" alt="License"></a>
  <a href="https://github.com/NoyaAdivi/busly/actions/workflows/tests.yml"><img src="https://img.shields.io/github/actions/workflow/status/NoyaAdivi/busly/tests.yml?branch=main&label=tests&labelColor=1F7350" alt="Tests"></a>
  <a href="https://github.com/NoyaAdivi/busly/commits/main"><img src="https://img.shields.io/github/last-commit/NoyaAdivi/busly?color=FFD5C9&labelColor=A8483A" alt="Last commit"></a>
  <a href="#stack"><img src="https://img.shields.io/badge/cost-%240-FBD5E0?labelColor=A03A5C" alt="Cost: $0"></a>
  <a href="#stack"><img src="https://img.shields.io/badge/PWA-installable-D9F3E7?labelColor=1F7350" alt="PWA"></a>
</p>

<h3 align="center">Real arrival times from where the bus actually is, and a ping the moment you should walk out the door.</h3>

<p align="center">
  Busly reads the Israeli Ministry of Transport open data (timetables + live bus positions),<br>
  works out how far each bus really is from your stop, and subtracts <b>your</b> walking time.<br>
  No sign-up, no ads, no server of its own. Installs on your phone like an app.
</p>

<table align="center">
  <tr>
    <td align="center" width="25%"><a href="#how"><b>📡 Live</b></a><br><sub>real bus positions (SIRI)</sub></td>
    <td align="center" width="25%"><a href="#features"><b>🏃‍♀️ Leave now</b></a><br><sub>alert from your walking time</sub></td>
    <td align="center" width="25%"><a href="#stack"><b>💸 $0</b></a><br><sub>static site on GitHub Pages</sub></td>
    <td align="center" width="25%"><a href="#privacy"><b>🔒 Private</b></a><br><sub>everything stays on your device</sub></td>
  </tr>
</table>

<p align="center">
  <a href="https://noyaadivi.github.io/busly/#/stop/demo"><img src="docs/images/board-en-light.png" width="48%" alt="Busly stop board in English"></a>
  <a href="https://noyaadivi.github.io/busly/#/stop/demo"><img src="docs/images/board-he-dark.png" width="48%" alt="Busly stop board in Hebrew, dark mode"></a>
</p>

<a name="features"></a>
## ✨ Features

<table>
  <tr valign="top">
    <td width="33%"><p><b>🚌 Stop board</b></p><ul>
      <li><b>Live vs timetable</b> clearly marked, with "seen 40s ago"</li>
      <li><b>Late / early</b> badge against the schedule</li>
      <li>Filter by line, refresh ring every 30 s</li>
      <li>Map with the stop, you, and every live bus with its heading</li></ul></td>
    <td width="33%"><p><b>🔔 Leave-now alerts</b></p><ul>
      <li>Walking time from your <b>GPS</b> or set by hand per stop</li>
      <li>Safety margin and early reminder in Settings</li>
      <li>Notification + sound + vibration</li>
      <li>Alert bar follows you across pages and reloads</li></ul></td>
    <td width="33%"><p><b>💜 Made for everyone</b></p><ul>
      <li><b>Stops near me</b> from OpenStreetMap, or search the map area</li>
      <li>Saved stops with nicknames ("Home", "Work")</li>
      <li>Hebrew / English, dark mode, draggable accessibility menu</li>
      <li>Installable PWA, opens offline, <a href="https://noyaadivi.github.io/busly/#/stop/demo">demo mode</a></li></ul></td>
  </tr>
</table>

<a name="how"></a>
## 🧠 How it works

```
GTFS timetable ─┐                                   ┌─► arrival time ─┐
                ├─► match ride ↔ bus ─► route left ─┤                 ├─► leave in = arrival − walk − margin
SIRI positions ─┘   (gtfs_ride_id or      ÷ speed   └─► late / early  │
                     line + start time)                               │
your GPS ─► distance × 1.3 ÷ walking pace ─► walk minutes ────────────┘
```

1. **Timetable:** `gtfs_stops` finds the stop by its number, `gtfs_ride_stops` lists every ride due in the next two hours.
2. **Live:** `siri_vehicle_locations` returns the latest position of every bus on those lines.
3. **Estimate:** route distance left (`shape_dist_traveled − distance_from_journey_start`) divided by a realistic bus speed (≈19 km/h in town, faster on long stretches). Buses already past the stop disappear.
4. **Leave now:** arrival minus your walk minus the safety margin. At zero you get the alert.

The logic lives in [`assets/core.js`](assets/core.js) as pure functions, covered by [`tests/core.test.js`](tests/core.test.js).

<a name="run"></a>
## 🚀 Run locally

```bash
git clone https://github.com/NoyaAdivi/busly.git
cd busly
python -m http.server 8000     # any static server works
# open http://localhost:8000
node --test                    # run the tests
```

<a name="stack"></a>
## 🛠 Tech stack

| | |
|---|---|
| **Frontend** | Vanilla JS, HTML, CSS (no build step), [Leaflet](https://leafletjs.com/) maps with CARTO tiles |
| **Data** | [Open Bus Stride API](https://open-bus-stride-api.hasadna.org.il/docs) by [Hasadna](https://www.hasadna.org.il/), built on [MOT GTFS + SIRI](https://www.gov.il/he/pages/gtfs_general_transit_feed_specifications) |
| **Stops nearby** | [OpenStreetMap](https://www.openstreetmap.org/copyright) via the Overpass API |
| **App** | PWA: manifest, service worker, notifications, offline shell |
| **Quality** | `node:test` unit tests + [GitHub Actions](.github/workflows/tests.yml) |
| **Hosting** | GitHub Pages, $0 |

<a name="privacy"></a>
## 🔒 Privacy

Saved stops, walking times and settings live only in your browser. Your location is used on the device to measure the distance to the stop and is never sent anywhere.

## 🙏 Credits

Data by the Israeli Ministry of Transport and [Open Bus / Hasadna](https://github.com/hasadna/open-bus-stride-api). Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Built by [Noya Adivi](https://www.linkedin.com/in/noya-adivi), sister project of [Kashuv](https://github.com/NoyaAdivi/kashuv) and [Okeat](https://github.com/NoyaAdivi/Okeat). [MIT license](LICENSE).
