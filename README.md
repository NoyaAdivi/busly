<div>

<p align="center">
  <a href="https://noyaadivi.github.io/busly/"><img src="docs/readme/banner-en.svg" width="100%" alt="Busly: When is my bus really coming"></a>
</p>

<p align="center"><a href="README.he.md"><img src="docs/readme/lang-he.svg" height="44" alt="לגרסה בעברית"></a></p>

<p align="center">
  <a href="https://noyaadivi.github.io/busly/"><img src="https://img.shields.io/badge/Live_site-D4EBFB?style=for-the-badge&logo=googlechrome&logoColor=1B2D5C" alt="Live site"></a>
  <a href="#how"><img src="https://img.shields.io/badge/How_it_works-DCF5EC?style=for-the-badge&logo=githubpages&logoColor=22745A" alt="How it works"></a>
  <a href="#run-locally"><img src="https://img.shields.io/badge/Run_it_yourself-EFEBFD?style=for-the-badge&logo=rocket&logoColor=5A4FC0" alt="Run it yourself"></a>
</p>

<p align="center">
  <a href="https://github.com/NoyaAdivi/busly/deployments"><img src="https://img.shields.io/badge/GitHub_Pages-live-DCF5EC?labelColor=1E5FA8&logo=githubpages&logoColor=white" alt="GitHub Pages"></a>
  <a href="https://github.com/NoyaAdivi/busly/commits/main"><img src="https://img.shields.io/github/last-commit/NoyaAdivi/busly?color=D6EBFF&labelColor=1E5FA8" alt="Last commit"></a>
  <a href="https://github.com/NoyaAdivi/busly/search?l=javascript"><img src="https://img.shields.io/github/languages/top/NoyaAdivi/busly?color=D6EBFF&labelColor=1E5FA8" alt="Top language"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-FDE8EC?labelColor=1E5FA8" alt="MIT"></a>
</p>

<h3 align="center">When is my bus really coming 🚌</h3>

<p align="center">
  Busly shows <b>when the bus will really arrive</b>, by its GPS and not just the timetable.<br>It knows <b>how long you take to walk to the stop</b>, and tells you exactly when to leave home,<br>with a <b>"Leave now!" alert</b> at the right moment.
</p>

<table align="center">
  <tr>
    <td align="center" width="25%"><a href="bus-core.js"><b>🛰️ Live GPS</b></a><br><sub>Ministry of Transport, SIRI</sub></td>
    <td align="center" width="25%"><a href="bus-core.js"><b>🚶 When to leave</b></a><br><sub>by your walking time</sub></td>
    <td align="center" width="25%"><a href="app.js"><b>🔔 Leave now</b></a><br><sub>an alert right on time</sub></td>
    <td align="center" width="25%"><a href="sw.js"><b>📲 Installable app</b></a><br><sub>works offline too</sub></td>
  </tr>
</table>

<p align="center">
  <a href="https://noyaadivi.github.io/busly/"><img src="docs/social/busly-github-en.png" width="100%" alt="Busly: When is my bus really coming"></a>
</p>

<p align="center">
  <a href="https://noyaadivi.github.io/busly/"><img src="docs/social/screenshot-en.png" width="100%" alt="Busly screens, in light and dark mode"></a>
</p>

<a name="what"></a>
<p align="center"><a href="#how"><img src="docs/readme/what-en.svg" width="100%" alt="What is Busly"></a></p>

<table>
  <tr valign="top">
    <td valign="top" width="33%">
      <p><b>🛰️ Real time</b></p>
      <ul>
        <li><a href="bus-core.js"><b>GTFS</b></a> timetable and live <b>SIRI</b> positions</li>
        <li>Time worked out from <b>the distance left</b> and real bus speed</li>
        <li>Late or early, in minutes</li>
        <li>Auto refresh every 30 seconds</li>
      </ul>
    </td>
    <td valign="top" width="33%">
      <p><b>🚶 When to leave</b></p>
      <ul>
        <li>Walking time from your location, <a href="bus-core.js"><b>with a street factor</b></a></li>
        <li>A <b>safety margin</b> and walking pace you choose</li>
        <li>"Leave in X min" next to every bus</li>
      </ul>
    </td>
    <td valign="top" width="33%">
      <p><b>🔔 Alerts</b></p>
      <ul>
        <li><a href="app.js">Tap 🔔 on a bus</a></li>
        <li>A message, vibration <b>and a browser notification</b> on time</li>
        <li>A list of every waiting alert</li>
      </ul>
    </td>
  </tr>
  <tr valign="top">
    <td valign="top" width="33%">
      <p><b>📍 Stops near me</b></p>
      <ul>
        <li>Stops within 600 m from <a href="bus-core.js"><b>OpenStreetMap</b></a></li>
        <li>Distance and walking time to each</li>
        <li><b>Saved stops</b>, and the last stop opens by itself</li>
      </ul>
    </td>
    <td valign="top" width="33%">
      <p><b>🗺️ Map</b></p>
      <ul>
        <li><a href="app.js"><b>Leaflet</b></a> with the stop and buses on the way</li>
        <li>The line number on every bus</li>
        <li>A <b>demo stop</b> that always works</li>
      </ul>
    </td>
    <td valign="top" width="33%">
      <p><b>♿ Accessible and pastel</b></p>
      <ul>
        <li><a href="noya-kit.js"><b>A draggable accessibility button</b></a> in the site's own soft pastels</li>
        <li><b>Dark mode</b>, Hebrew and English</li>
        <li>Its own <a href="theme.css"><b>transit line design</b></a>: the menu is a bus line with stops, cards are station signs with a line color, and a bus drives to the stop while the sign counts down. The home page is a departure board: the scene sits on top and the stat tiles flip in like a station sign.</li>
        <li>A <b>fixed menu</b> that stays in the same place on every page, with plain buttons for language, dark mode, help and FAQ</li>
        <li><a href="faq.js"><b>A searchable FAQ</b></a></li>
      </ul>
    </td>
  </tr>
</table>

<a name="how"></a>
<p align="center"><a href="#tech-stack"><img src="docs/readme/how-en.svg" width="100%" alt="How it works"></a></p>

</div>

```mermaid
flowchart LR
  N0(["🚏 Stop number"])
  N1(["📅 GTFS: planned"])
  N2(["🛰️ SIRI: live position"])
  N3(["📏 Distance left"])
  N4(["⏱️ Real arrival"])
  N5(["🔔 Leave now"])
  N0 --> N1
  N1 --> N2
  N2 --> N3
  N3 --> N4
  N4 --> N5
  style N0 fill:#D6EBFF,stroke:#1E5FA8,color:#1E5FA8
  style N1 fill:#EFEBFD,stroke:#6F63D0,color:#1E5FA8
  style N2 fill:#DCF5EC,stroke:#2F8F6F,color:#1E5FA8
  style N3 fill:#D6EBFF,stroke:#1E5FA8,color:#1E5FA8
  style N4 fill:#EFEBFD,stroke:#6F63D0,color:#1E5FA8
  style N5 fill:#DCF5EC,stroke:#2F8F6F,color:#1E5FA8
```

<div>

<p align="center"><sub>The data comes from the Ministry of Transport open data through the Public Knowledge Workshop Open Bus Stride API. The logic: <a href="bus-core.js">bus-core.js</a> · The UI: <a href="app.js">app.js</a></sub></p>

<a name="tech-stack"></a>
<p align="center"><a href="#run-locally"><img src="docs/readme/stack-en.svg" width="100%" alt="Tech stack"></a></p>

<p align="center">
<a href="https://noyaadivi.github.io/busly/"><img src="https://img.shields.io/badge/HTML5-D4EBFB?style=for-the-badge&logo=html5&logoColor=1B2D5C" alt="HTML5"></a>
<a href="https://noyaadivi.github.io/busly/"><img src="https://img.shields.io/badge/CSS3-D4EBFB?style=for-the-badge&logo=css&logoColor=1B2D5C" alt="CSS3"></a>
<a href="https://noyaadivi.github.io/busly/"><img src="https://img.shields.io/badge/Vanilla_JS-D4EBFB?style=for-the-badge&logo=javascript&logoColor=1B2D5C" alt="Vanilla JS"></a>
<a href="https://noyaadivi.github.io/busly/"><img src="https://img.shields.io/badge/Open_Bus_Stride-DCF5EC?style=for-the-badge&logo=databricks&logoColor=22745A" alt="Open Bus Stride"></a>
<a href="https://noyaadivi.github.io/busly/"><img src="https://img.shields.io/badge/Leaflet-DCF5EC?style=for-the-badge&logo=leaflet&logoColor=22745A" alt="Leaflet"></a>
<a href="https://noyaadivi.github.io/busly/"><img src="https://img.shields.io/badge/OpenStreetMap-EFEBFD?style=for-the-badge&logo=openstreetmap&logoColor=5A4FC0" alt="OpenStreetMap"></a>
<a href="https://noyaadivi.github.io/busly/"><img src="https://img.shields.io/badge/PWA-EFEBFD?style=for-the-badge&logo=pwa&logoColor=5A4FC0" alt="PWA"></a>
<a href="https://noyaadivi.github.io/busly/"><img src="https://img.shields.io/badge/GitHub_Pages-FDE8EC?style=for-the-badge&logo=githubpages&logoColor=B2465E" alt="GitHub Pages"></a>
</p>

<a name="run-locally"></a>
<p align="center"><a href="#contact"><img src="docs/readme/run-en.svg" width="100%" alt="Run it yourself"></a></p>

1. Get the code: click **Code** above and then **Download ZIP**, or `git clone https://github.com/NoyaAdivi/busly.git`
2. In the folder run any static server, for example `npx serve .` or `python -m http.server`
3. Open the address it prints in the browser, and that's it. No build step and no dependencies.

</div>

<details>
<summary><b>📂 Project structure</b></summary>

```
busly/
├── index.html            App shell
├── app.js                Home, stop, nearby, alerts
├── bus-core.js           API, real time and when to leave
├── styles.css            Shared layout, fixed menu, dark mode
├── app.css               Components of this site
├── theme.css             The site's own design
├── theme.js              The motion of that design
├── core.js               Navigation, sheets, language, toasts
├── noya-kit.js           Draggable accessibility button + dark mode
├── noya-app.js           FAQ, installable app
├── fx.js                 Ripples, sparkles, motion
├── faq.js                The questions and answers
├── sw.js                 Service Worker for offline
├── manifest.webmanifest  Install settings
├── logo.svg              Animated logo
└── docs/                 README graphics
```

</details>

<details>
<summary><b>🙏 Credits</b></summary>

[Open Bus Stride API](https://open-bus-stride-api.hasadna.org.il/docs) by [The Public Knowledge Workshop](https://www.hasadna.org.il) · [Leaflet](https://leafletjs.com) (BSD 2) · Maps © [OpenStreetMap](https://www.openstreetmap.org/copyright) · Fonts [Rubik](https://fonts.google.com/specimen/Rubik) and [Varela Round](https://fonts.google.com/specimen/Varela+Round) (SIL OFL) · Design based on [Nestly](https://github.com/NoyaAdivi/nestly)
</details>

<div>

<a name="contact"></a>
<p align="center"><a href="https://www.linkedin.com/in/noya-adivi/"><img src="docs/readme/footer-en.svg" width="100%" alt="Built by Noya Adivi"></a></p>

<p align="center">
  <a href="https://noyaadivi.github.io/busly/"><img src="https://img.shields.io/badge/Open_Busly-D4EBFB?style=for-the-badge&logo=googlechrome&logoColor=1B2D5C" alt="Open Busly"></a>
  <a href="https://www.linkedin.com/in/noya-adivi/"><img src="https://img.shields.io/badge/LinkedIn-EFEBFD?style=for-the-badge&logo=data:image/svg%2bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0iIzVBNEZDMCIgZD0iTTIwLjQ1IDIwLjQ1aC0zLjU2di01LjU3YzAtMS4zMy0uMDMtMy4wNC0xLjg1LTMuMDQtMS44NiAwLTIuMTQgMS40NS0yLjE0IDIuOTR2NS42N0g5LjM1VjloMy40MXYxLjU2aC4wNWMuNDgtLjkgMS42NC0xLjg1IDMuMzctMS44NSAzLjYgMCA0LjI3IDIuMzcgNC4yNyA1LjQ2djYuMjh6TTUuMzQgNy40M2EyLjA2IDIuMDYgMCAxIDEgMC00LjEzIDIuMDYgMi4wNiAwIDAgMSAwIDQuMTN6TTcuMTIgMjAuNDVIMy41NlY5aDMuNTZ2MTEuNDV6TTIyLjIyIDBIMS43N0MuNzkgMCAwIC43NyAwIDEuNzN2MjAuNTRDMCAyMy4yMy43OSAyNCAxLjc3IDI0aDIwLjQ1Yy45OCAwIDEuNzgtLjc3IDEuNzgtMS43M1YxLjczQzI0IC43NyAyMy4yIDAgMjIuMjIgMHoiLz48L3N2Zz4=" alt="LinkedIn"></a>
  <a href="https://noyaadivi.github.io/noya-website"><img src="https://img.shields.io/badge/Portfolio-DCF5EC?style=for-the-badge&logo=githubpages&logoColor=22745A" alt="Portfolio"></a>
  <a href="https://github.com/NoyaAdivi"><img src="https://img.shields.io/badge/More_projects-FDE8EC?style=for-the-badge&logo=github&logoColor=B2465E" alt="More projects"></a>
</p>

</div>
