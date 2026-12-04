window.NOYA_FAQ = {
  title: { he: 'יש שאלה על Busly? יש תשובה', en: 'Questions about Busly? Answered' },
  topics: [
    { id: 'start', icon: '🚏', he: 'התחלה', en: 'Getting started' },
    { id: 'times', icon: '🛰️', he: 'זמנים', en: 'Times' },
    { id: 'data', icon: '🔒', he: 'נתונים ופרטיות', en: 'Data & privacy' }
  ],
  items: [
    { t: 'start', he: ['איפה מוצאים את מספר התחנה?', 'על השלט בתחנה, בדרך כלל 5 ספרות. אפשר גם ללחוץ "תחנות לידי" ולבחור מהרשימה.'], en: ['Where do I find the stop number?', 'On the sign at the stop, usually 5 digits. You can also tap "Stops near me" and pick from the list.'] },
    { t: 'start', he: ['איך שומרים תחנה?', 'בתחנה לוחצים על הכוכב ☆. התחנות השמורות מופיעות בדף הבית, והתחנה האחרונה נפתחת לבד בכניסה הבאה.'], en: ['How do I save a stop?', 'On a stop tap the star ☆. Saved stops show on the home page, and the last stop opens by itself next time.'] },
    { t: 'times', he: ['מה ההבדל בין "לפי GPS" ל"לפי לוח זמנים"?', 'כשהאוטובוס משדר מיקום, Busly מחשב כמה מטרים נשארו לו עד התחנה ובאיזו מהירות אוטובוסים נוסעים באמת, ומשם את זמן ההגעה. בלי שידור, מוצג הזמן מלוח הזמנים.'], en: ['GPS live vs Timetable?', 'When a bus sends its position, Busly works out how many meters it has left and how fast buses really move, and from that the arrival time. Without a signal, the timetable time is shown.'] },
    { t: 'times', he: ['איך יודעים מתי לצאת?', 'Busly מחשב את זמן ההליכה מהמיקום שלך לתחנה (או 5 דקות אם אין מיקום), מוסיף מרווח ביטחון ואומר "יוצאים בעוד X דקות". אפשר לתקן את זמן ההליכה בלחיצה על 🚶.'], en: ['How do I know when to leave?', 'Busly works out the walking time from your location to the stop (or 5 minutes without a location), adds a safety margin and says "Leave in X min". Tap 🚶 to correct the walking time.'] },
    { t: 'times', he: ['איך עובדת התראת "יוצאים עכשיו"?', 'לוחצים 🔔 ליד אוטובוס. בזמן המדויק מופיעה הודעה, הטלפון רוטט, ואם אישרת התראות מגיעה גם התראה של הדפדפן. צריך להשאיר את האתר פתוח.'], en: ['How does the "Leave now" alert work?', 'Tap 🔔 next to a bus. At the right moment a message pops up, the phone vibrates, and if you allowed notifications a browser notification arrives too. Keep the site open.'] },
    { t: 'data', he: ['מאיפה הנתונים?', 'ממאגר הנתונים הפתוח של משרד התחבורה (GTFS ו־SIRI), דרך Open Bus Stride API של הסדנא לידע ציבורי. התחנות הקרובות מגיעות מ־OpenStreetMap.'], en: ['Where does the data come from?', 'From the Ministry of Transport open data (GTFS and SIRI), through the Public Knowledge Workshop Open Bus Stride API. Nearby stops come from OpenStreetMap.'] },
    { t: 'data', he: ['המיקום שלי נשמר?', 'לא. הוא משמש רק בדפדפן כדי למצוא תחנות ולחשב זמן הליכה.'], en: ['Is my location stored?', 'No. It is used only in the browser to find stops and measure walking time.'] }
  ]
};
