<div dir="rtl">

<p align="center">
  <a href="https://noyaadivi.github.io/busly/"><img src="docs/readme/banner-he.svg" width="100%" alt="Busly: מתי האוטובוס שלי מגיע, באמת"></a>
</p>

<p align="center"><a href="README.md"><img src="docs/readme/lang-en.svg" height="44" alt="Read in English"></a></p>

<p align="center">
  <a href="https://noyaadivi.github.io/busly/"><img src="https://img.shields.io/badge/%D7%9C%D7%90%D7%AA%D7%A8_%D7%94%D7%97%D7%99-D4EBFB?style=for-the-badge&logo=googlechrome&logoColor=1B2D5C" alt="לאתר החי"></a>
  <a href="#how"><img src="https://img.shields.io/badge/%D7%90%D7%99%D7%9A_%D7%96%D7%94_%D7%A2%D7%95%D7%91%D7%93-DCF5EC?style=for-the-badge&logo=githubpages&logoColor=22745A" alt="איך זה עובד"></a>
  <a href="#run-locally"><img src="https://img.shields.io/badge/%D7%9C%D7%94%D7%A8%D7%99%D7%A5_%D7%91%D7%A2%D7%A6%D7%9E%D7%9A-EFEBFD?style=for-the-badge&logo=rocket&logoColor=5A4FC0" alt="להריץ בעצמך"></a>
</p>

<p align="center">
  <a href="https://github.com/NoyaAdivi/busly/deployments"><img src="https://img.shields.io/badge/GitHub_Pages-live-DCF5EC?labelColor=1E5FA8&logo=githubpages&logoColor=white" alt="GitHub Pages"></a>
  <a href="https://github.com/NoyaAdivi/busly/commits/main"><img src="https://img.shields.io/github/last-commit/NoyaAdivi/busly?color=D6EBFF&labelColor=1E5FA8" alt="עדכון אחרון"></a>
  <a href="https://github.com/NoyaAdivi/busly/search?l=javascript"><img src="https://img.shields.io/github/languages/top/NoyaAdivi/busly?color=D6EBFF&labelColor=1E5FA8" alt="שפה עיקרית"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-FDE8EC?labelColor=1E5FA8" alt="MIT"></a>
</p>

<h3 align="center">מתי האוטובוס שלי מגיע, באמת 🚌</h3>

<p align="center">
  Busly מראה <b>מתי האוטובוס באמת יגיע</b>, לפי ה־GPS שלו ולא רק לפי לוח הזמנים.<br>הוא יודע <b>כמה זמן לוקח לך ללכת לתחנה</b>, ואומר בדיוק מתי לצאת מהבית,<br>עם <b>התראת "יוצאים עכשיו!"</b> בזמן הנכון.
</p>

<table align="center" dir="rtl">
  <tr>
    <td align="center" width="25%"><a href="bus-core.js"><b>🛰️ GPS חי</b></a><br><sub>משרד התחבורה, SIRI</sub></td>
    <td align="center" width="25%"><a href="bus-core.js"><b>🚶 מתי לצאת</b></a><br><sub>לפי זמן ההליכה שלך</sub></td>
    <td align="center" width="25%"><a href="app.js"><b>🔔 יוצאים עכשיו</b></a><br><sub>התראה בדיוק בזמן</sub></td>
    <td align="center" width="25%"><a href="sw.js"><b>📲 אפליקציה להתקנה</b></a><br><sub>עובדת גם בלי אינטרנט</sub></td>
  </tr>
</table>

<p align="center">
  <a href="https://noyaadivi.github.io/busly/"><img src="docs/social/busly-github-he.png" width="100%" alt="Busly: מתי האוטובוס שלי מגיע, באמת"></a>
</p>

<p align="center">
  <a href="https://noyaadivi.github.io/busly/"><img src="docs/social/screenshot-he.png" width="100%" alt="המסכים של Busly, במצב בהיר וכהה"></a>
</p>

<a name="what"></a>
<p align="center"><a href="#how"><img src="docs/readme/what-he.svg" width="100%" alt="מה זה Busly"></a></p>

<table dir="rtl">
  <tr valign="top">
    <td valign="top" width="33%" dir="rtl">
      <p><b>🛰️ זמן אמיתי</b></p>
      <ul>
        <li>לוח זמנים <a href="bus-core.js"><b>GTFS</b></a> ומיקומים חיים <b>SIRI</b></li>
        <li>הזמן מחושב לפי <b>המרחק שנשאר</b> ומהירות אוטובוס אמיתית</li>
        <li>מאחר או מקדים, בדקות</li>
        <li>רענון אוטומטי כל 30 שניות</li>
      </ul>
    </td>
    <td valign="top" width="33%" dir="rtl">
      <p><b>🚶 מתי לצאת</b></p>
      <ul>
        <li>זמן הליכה מהמיקום שלך, <a href="bus-core.js"><b>עם מקדם רחובות</b></a></li>
        <li><b>מרווח ביטחון</b> וקצב הליכה שבוחרים</li>
        <li>"יוצאים בעוד X דק׳" ליד כל אוטובוס</li>
      </ul>
    </td>
    <td valign="top" width="33%" dir="rtl">
      <p><b>🔔 התראות</b></p>
      <ul>
        <li><a href="app.js">לוחצים 🔔 על אוטובוס</a></li>
        <li>הודעה, רטט <b>והתראת דפדפן</b> בזמן</li>
        <li>רשימה של כל ההתראות שמחכות</li>
      </ul>
    </td>
  </tr>
  <tr valign="top">
    <td valign="top" width="33%" dir="rtl">
      <p><b>📍 תחנות לידי</b></p>
      <ul>
        <li>תחנות ב־600 מטר מ־<a href="bus-core.js"><b>OpenStreetMap</b></a></li>
        <li>מרחק וזמן הליכה לכל תחנה</li>
        <li><b>תחנות שמורות</b> והתחנה האחרונה נפתחת לבד</li>
      </ul>
    </td>
    <td valign="top" width="33%" dir="rtl">
      <p><b>🗺️ מפה</b></p>
      <ul>
        <li><a href="app.js"><b>Leaflet</b></a> עם התחנה והאוטובוסים בדרך</li>
        <li>מספר הקו על כל אוטובוס</li>
        <li><b>תחנה לדוגמה</b> שעובדת תמיד</li>
      </ul>
    </td>
    <td valign="top" width="33%" dir="rtl">
      <p><b>♿ נגיש ופסטלי</b></p>
      <ul>
        <li><a href="noya-kit.js"><b>כפתור נגישות שאפשר להזיז</b></a> בצבעים הפסטליים של האתר</li>
        <li><b>מצב כהה</b>, עברית ואנגלית</li>
        <li><a href="theme.css"><b>עיצוב קו תחבורה</b></a> משלו: התפריט הוא קו אוטובוס עם תחנות, הכרטיסים הם שלטי תחנה עם צבע קו, ואוטובוס נוסע לתחנה בזמן שהשלט סופר לאחור. דף הבית הוא לוח יציאות: הסצנה למעלה, וכרטיסי המספרים מתהפכים פנימה כמו שלט תחנה.</li>
        <li><b>תפריט קבוע</b> שנשאר באותו מקום בכל עמוד, עם כפתורים פשוטים לשפה, מצב כהה, עזרה ושאלות נפוצות</li>
        <li><a href="faq.js"><b>שאלות נפוצות עם חיפוש</b></a></li>
      </ul>
    </td>
  </tr>
</table>

<a name="how"></a>
<p align="center"><a href="#tech-stack"><img src="docs/readme/how-he.svg" width="100%" alt="איך זה עובד"></a></p>

</div>

```mermaid
flowchart RL
  N0(["🚏 מספר תחנה"])
  N1(["📅 GTFS: מתוכנן"])
  N2(["🛰️ SIRI: מיקום חי"])
  N3(["📏 מרחק שנשאר"])
  N4(["⏱️ זמן הגעה אמיתי"])
  N5(["🔔 יוצאים עכשיו"])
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

<div dir="rtl">

<p align="center"><sub>הנתונים מגיעים מהמאגר הפתוח של משרד התחבורה דרך Open Bus Stride API של הסדנא לידע ציבורי. הלוגיקה: <a href="bus-core.js">bus-core.js</a> · הממשק: <a href="app.js">app.js</a></sub></p>

<a name="tech-stack"></a>
<p align="center"><a href="#run-locally"><img src="docs/readme/stack-he.svg" width="100%" alt="טכנולוגיות"></a></p>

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
<p align="center"><a href="#contact"><img src="docs/readme/run-he.svg" width="100%" alt="להריץ בעצמך"></a></p>

1. מורידים את הקוד: לוחצים למעלה על **Code** ואז **Download ZIP**, או `git clone https://github.com/NoyaAdivi/busly.git`
2. בתיקייה מריצים שרת סטטי כלשהו, למשל `npx serve .` או `python -m http.server`
3. פותחים בדפדפן את הכתובת שמופיעה, וזהו. אין שלב בנייה ואין תלויות.

</div>

<details dir="rtl">
<summary><b>📂 מבנה הפרויקט</b></summary>

```
busly/
├── index.html            מעטפת האתר
├── app.js                בית, תחנה, תחנות לידי, התראות
├── bus-core.js           API, חישוב זמן אמיתי ומתי לצאת
├── styles.css            מבנה משותף, תפריט קבוע, מצב כהה
├── app.css               רכיבים של האתר הזה
├── theme.css             העיצוב הייחודי של האתר
├── theme.js              האנימציות של העיצוב
├── core.js               ניווט, חלונות, שפה, הודעות
├── noya-kit.js           כפתור נגישות שאפשר להזיז + מצב כהה
├── noya-app.js           שאלות נפוצות, התקנה כאפליקציה
├── fx.js                 אדוות, נצנצים, תנועה
├── faq.js                השאלות והתשובות
├── sw.js                 Service Worker לעבודה אופליין
├── manifest.webmanifest  הגדרות התקנה
├── logo.svg              לוגו מונפש
└── docs/                 גרפיקה ל־README
```

</details>

<details dir="rtl">
<summary><b>🙏 קרדיטים</b></summary>

[Open Bus Stride API](https://open-bus-stride-api.hasadna.org.il/docs) של [הסדנא לידע ציבורי](https://www.hasadna.org.il) · [Leaflet](https://leafletjs.com) (BSD 2) · מפות © [OpenStreetMap](https://www.openstreetmap.org/copyright) · גופנים [Rubik](https://fonts.google.com/specimen/Rubik) ו־[Varela Round](https://fonts.google.com/specimen/Varela+Round) (SIL OFL) · העיצוב מבוסס על [Nestly](https://github.com/NoyaAdivi/nestly)
</details>

<div dir="rtl">

<a name="contact"></a>
<p align="center"><a href="https://www.linkedin.com/in/noya-adivi/"><img src="docs/readme/footer-he.svg" width="100%" alt="נבנה על ידי נויה אדיבי"></a></p>

<p align="center">
  <a href="https://noyaadivi.github.io/busly/"><img src="https://img.shields.io/badge/%D7%9C%D7%A4%D7%AA%D7%95%D7%97_%D7%90%D7%AA_Busly-D4EBFB?style=for-the-badge&logo=googlechrome&logoColor=1B2D5C" alt="לפתוח את Busly"></a>
  <a href="https://www.linkedin.com/in/noya-adivi/"><img src="https://img.shields.io/badge/%D7%9C%D7%99%D7%A0%D7%A7%D7%93%D7%90%D7%99%D7%9F-EFEBFD?style=for-the-badge&logo=data:image/svg%2bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0iIzVBNEZDMCIgZD0iTTIwLjQ1IDIwLjQ1aC0zLjU2di01LjU3YzAtMS4zMy0uMDMtMy4wNC0xLjg1LTMuMDQtMS44NiAwLTIuMTQgMS40NS0yLjE0IDIuOTR2NS42N0g5LjM1VjloMy40MXYxLjU2aC4wNWMuNDgtLjkgMS42NC0xLjg1IDMuMzctMS44NSAzLjYgMCA0LjI3IDIuMzcgNC4yNyA1LjQ2djYuMjh6TTUuMzQgNy40M2EyLjA2IDIuMDYgMCAxIDEgMC00LjEzIDIuMDYgMi4wNiAwIDAgMSAwIDQuMTN6TTcuMTIgMjAuNDVIMy41NlY5aDMuNTZ2MTEuNDV6TTIyLjIyIDBIMS43N0MuNzkgMCAwIC43NyAwIDEuNzN2MjAuNTRDMCAyMy4yMy43OSAyNCAxLjc3IDI0aDIwLjQ1Yy45OCAwIDEuNzgtLjc3IDEuNzgtMS43M1YxLjczQzI0IC43NyAyMy4yIDAgMjIuMjIgMHoiLz48L3N2Zz4=" alt="לינקדאין"></a>
  <a href="https://noyaadivi.github.io/noya-website"><img src="https://img.shields.io/badge/%D7%A4%D7%95%D7%A8%D7%98%D7%A4%D7%95%D7%9C%D7%99%D7%95-DCF5EC?style=for-the-badge&logo=githubpages&logoColor=22745A" alt="פורטפוליו"></a>
  <a href="https://github.com/NoyaAdivi"><img src="https://img.shields.io/badge/%D7%A2%D7%95%D7%93_%D7%A4%D7%A8%D7%95%D7%99%D7%A7%D7%98%D7%99%D7%9D-FDE8EC?style=for-the-badge&logo=github&logoColor=B2465E" alt="עוד פרויקטים"></a>
</p>

</div>
