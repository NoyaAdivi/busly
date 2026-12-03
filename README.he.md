<div dir="rtl">

<p align="center">
  <a href="https://noyaadivi.github.io/busly/"><img src="docs/readme/banner-he.svg" width="100%" alt="Busly: מתי האוטובוס שלי מגיע, באמת. זמני הגעה בזמן אמת והתראת צאי עכשיו מהנתונים הפתוחים של משרד התחבורה"></a>
</p>

<p align="center"><a href="README.md"><img src="docs/readme/lang-en.svg" height="44" alt="English version"></a></p>

<p align="center">
  <a href="https://noyaadivi.github.io/busly/"><img src="https://img.shields.io/badge/לאפליקציה_החיה-FBD5E0?style=for-the-badge&logo=googlechrome&logoColor=A03A5C" alt="לאפליקציה החיה"></a>
  <a href="https://noyaadivi.github.io/busly/#/stop/demo"><img src="https://img.shields.io/badge/הדגמה-FFD5C9?style=for-the-badge&logo=sparkfun&logoColor=A8483A" alt="Demo"></a>
  <a href="#run"><img src="https://img.shields.io/badge/הרצה_מקומית-D9F3E7?style=for-the-badge&logo=github&logoColor=1F7350" alt="Run locally"></a>
  <a href="#how"><img src="https://img.shields.io/badge/איך_זה_עובד-DAD5FF?style=for-the-badge&logo=databricks&logoColor=5548C8" alt="How it works"></a>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/github/license/NoyaAdivi/busly?color=DAD5FF&labelColor=5548C8" alt="License"></a>
  <a href="https://github.com/NoyaAdivi/busly/actions/workflows/tests.yml"><img src="https://img.shields.io/github/actions/workflow/status/NoyaAdivi/busly/tests.yml?branch=main&label=tests&labelColor=1F7350" alt="Tests"></a>
  <a href="https://github.com/NoyaAdivi/busly/commits/main"><img src="https://img.shields.io/github/last-commit/NoyaAdivi/busly?color=FFD5C9&labelColor=A8483A" alt="Last commit"></a>
  <a href="#stack"><img src="https://img.shields.io/badge/cost-%240-FBD5E0?labelColor=A03A5C" alt="Cost: $0"></a>
  <a href="#stack"><img src="https://img.shields.io/badge/PWA-installable-D9F3E7?labelColor=1F7350" alt="PWA"></a>
</p>

<h3 align="center">זמני הגעה לפי המקום שבו האוטובוס באמת נמצא, והתראה ברגע שצריך לצאת מהבית.</h3>

<p align="center">
  Busly קוראת את הנתונים הפתוחים של משרד התחבורה (לוחות זמנים + מיקום חי של אוטובוסים),<br>
  מחשבת כמה רחוק כל אוטובוס באמת מהתחנה שלך, ומורידה את זמן ההליכה <b>שלך</b>.<br>
  בלי הרשמה, בלי פרסומות, בלי שרת משלה. מתקינים בטלפון כמו אפליקציה.
</p>

<table align="center">
  <tr>
    <td align="center" width="25%"><a href="#how"><b>📡 חי</b></a><br><sub>מיקום אמיתי של האוטובוס (SIRI)</sub></td>
    <td align="center" width="25%"><a href="#features"><b>🏃‍♀️ צאי עכשיו</b></a><br><sub>לפי זמן ההליכה שלך</sub></td>
    <td align="center" width="25%"><a href="#stack"><b>💸 0 ₪</b></a><br><sub>אתר סטטי ב-GitHub Pages</sub></td>
    <td align="center" width="25%"><a href="#privacy"><b>🔒 פרטי</b></a><br><sub>הכל נשאר במכשיר</sub></td>
  </tr>
</table>

<p align="center">
  <a href="https://noyaadivi.github.io/busly/#/stop/demo"><img src="docs/images/board-he-light.png" width="48%" alt="לוח התחנה של Busly"></a>
  <a href="https://noyaadivi.github.io/busly/#/stop/demo"><img src="docs/images/board-he-dark.png" width="48%" alt="לוח התחנה של Busly במצב כהה"></a>
</p>

<a name="features"></a>
## ✨ מה יש בפנים

<table>
  <tr valign="top">
    <td width="33%"><p><b>🚌 לוח התחנה</b></p><ul>
      <li><b>חי מול לוח זמנים</b> מסומן בבירור, עם "נראה לפני 40 שנ'"</li>
      <li>תגית <b>איחור / הקדמה</b> מול לוח הזמנים</li>
      <li>סינון לפי קו, רענון כל 30 שניות</li>
      <li>מפה עם התחנה, איתך וכל אוטובוס חי וכיוון הנסיעה שלו</li></ul></td>
    <td width="33%"><p><b>🔔 התראת צאי עכשיו</b></p><ul>
      <li>זמן הליכה לפי <b>GPS</b> או ידני לכל תחנה</li>
      <li>מרווח ביטחון ותזכורת מוקדמת בהגדרות</li>
      <li>התראה + צליל + רטט</li>
      <li>פס ההתראה נשאר גם במעבר בין עמודים ואחרי רענון</li></ul></td>
    <td width="33%"><p><b>💜 לכולם</b></p><ul>
      <li><b>תחנות לידי</b> מ-OpenStreetMap, או חיפוש באזור המפה</li>
      <li>תחנות שמורות עם כינוי ("בית", "עבודה")</li>
      <li>עברית / אנגלית, מצב כהה, תפריט נגישות נגרר</li>
      <li>PWA להתקנה, נפתחת גם בלי אינטרנט, <a href="https://noyaadivi.github.io/busly/#/stop/demo">מצב הדגמה</a></li></ul></td>
  </tr>
</table>

<a name="how"></a>
## 🧠 איך זה עובד

1. **לוח זמנים:** `gtfs_stops` מוצא את התחנה לפי המספר שלה, ו-`gtfs_ride_stops` מחזיר כל נסיעה שמגיעה בשעתיים הקרובות.
2. **חי:** `siri_vehicle_locations` מחזיר את המיקום האחרון של כל אוטובוס בקווים האלה.
3. **הערכה:** המרחק שנשאר במסלול (`shape_dist_traveled − distance_from_journey_start`) חלקי מהירות ריאלית של אוטובוס (כ-19 קמ"ש בעיר, יותר בקטעים ארוכים). אוטובוס שכבר עבר את התחנה נעלם מהרשימה.
4. **צאי עכשיו:** זמן ההגעה פחות ההליכה שלך פחות מרווח הביטחון. באפס מגיעה ההתראה.

כל הלוגיקה נמצאת ב-[`assets/core.js`](assets/core.js) כפונקציות טהורות, עם בדיקות ב-[`tests/core.test.js`](tests/core.test.js).

<a name="run"></a>
## 🚀 הרצה מקומית

```bash
git clone https://github.com/NoyaAdivi/busly.git
cd busly
python -m http.server 8000     # כל שרת סטטי עובד
# לפתוח את http://localhost:8000
node --test                    # הרצת הבדיקות
```

<a name="stack"></a>
## 🛠 טכנולוגיות

| | |
|---|---|
| **צד לקוח** | JavaScript, HTML, CSS בלי build, מפות [Leaflet](https://leafletjs.com/) עם CARTO |
| **נתונים** | [Open Bus Stride API](https://open-bus-stride-api.hasadna.org.il/docs) של [הסדנא לידע ציבורי](https://www.hasadna.org.il/), מבוסס על [GTFS ו-SIRI של משרד התחבורה](https://www.gov.il/he/pages/gtfs_general_transit_feed_specifications) |
| **תחנות קרובות** | [OpenStreetMap](https://www.openstreetmap.org/copyright) דרך Overpass API |
| **אפליקציה** | PWA: manifest, service worker, התראות, מעטפת אופליין |
| **איכות** | בדיקות `node:test` + [GitHub Actions](.github/workflows/tests.yml) |
| **אחסון** | GitHub Pages, חינם |

<a name="privacy"></a>
## 🔒 פרטיות

תחנות שמורות, זמני הליכה והגדרות נשמרים רק בדפדפן שלך. המיקום משמש במכשיר רק כדי למדוד את המרחק לתחנה ולא נשלח לשום מקום.

## 🙏 תודות

הנתונים של משרד התחבורה ושל [Open Bus / הסדנא](https://github.com/hasadna/open-bus-stride-api). נתוני מפה © [התורמים של OpenStreetMap](https://www.openstreetmap.org/copyright). נבנה על ידי [נויה אדיבי](https://www.linkedin.com/in/noya-adivi), פרויקט אחות של [Kashuv](https://github.com/NoyaAdivi/kashuv) ו-[Okeat](https://github.com/NoyaAdivi/Okeat). [רישיון MIT](LICENSE).

</div>
