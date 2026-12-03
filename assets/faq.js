/* FAQ content for noya-app.js */
window.NOYA_FAQ = {
 "topics": [
  {
   "id": "times",
   "icon": "⏱️",
   "he": "זמני הגעה",
   "en": "Arrival times"
  },
  {
   "id": "alert",
   "icon": "🔔",
   "he": "צאי עכשיו",
   "en": "Leave now"
  },
  {
   "id": "stops",
   "icon": "🚏",
   "he": "תחנות",
   "en": "Stops"
  },
  {
   "id": "app",
   "icon": "📲",
   "he": "אפליקציה ופרטיות",
   "en": "App and privacy"
  }
 ],
 "items": [
  {
   "t": "times",
   "he": [
    "מאיפה מגיעים הנתונים?",
    "הנתונים הפתוחים של משרד התחבורה: לוח הזמנים (GTFS) והמיקום החי של האוטובוסים (SIRI), דרך פרויקט Open Bus של הסדנא לידע ציבורי."
   ],
   "en": [
    "Where does the data come from?",
    "Ministry of Transport open data: the timetable (GTFS) and live bus positions (SIRI), through the Open Bus project of the Public Knowledge Workshop."
   ]
  },
  {
   "t": "times",
   "he": [
    "מה ההבדל בין \"חי\" ל\"לפי לוח זמנים\"?",
    "\"חי\" אומר שראינו את האוטובוס על המפה וחישבנו לפי המקום שבו הוא באמת נמצא. \"לפי לוח זמנים\" אומר שעוד אין אות חי, למשל כשהאוטובוס עוד לא יצא מהמסוף."
   ],
   "en": [
    "What is the difference between \"Live\" and \"Timetable\"?",
    "\"Live\" means we saw the bus on the map and estimated from where it really is. \"Timetable\" means there is no live signal yet, for example before the bus leaves its terminal."
   ]
  },
  {
   "t": "times",
   "he": [
    "כל כמה זמן הזמנים מתעדכנים?",
    "כל 30 שניות, אוטומטית. העיגול ליד כפתור הרענון מראה מתי הרענון הבא, ואפשר ללחוץ עליו כדי לרענן מיד."
   ],
   "en": [
    "How often do times update?",
    "Every 30 seconds, automatically. The ring around the refresh button shows the next update, and tapping it refreshes right away."
   ]
  },
  {
   "t": "alert",
   "he": [
    "איך עובדת ההתראה \"צאי עכשיו\"?",
    "לוחצים על הפעמון ליד האוטובוס. Busly מחשבת: זמן הגעה פחות זמן ההליכה שלך פחות מרווח הביטחון, ומתריעה בצליל, ברטט ובהתראה כשהגיע הזמן לצאת."
   ],
   "en": [
    "How does the \"leave now\" alert work?",
    "Tap the bell next to a bus. Busly takes the arrival time minus your walk minus the safety margin, and alerts you with a sound, a buzz and a notification when it is time to go."
   ]
  },
  {
   "t": "alert",
   "he": [
    "ההתראה עובדת גם כשהאפליקציה סגורה?",
    "ההתראה עובדת כל עוד Busly פתוחה, גם ברקע או בלשונית אחרת. אם סוגרים אותה לגמרי, היא תמשיך מאיפה שעצרה כשפותחים שוב."
   ],
   "en": [
    "Does the alert work when the app is closed?",
    "The alert works while Busly is open, even in the background or another tab. If you close it completely, it picks up again when you reopen it."
   ]
  },
  {
   "t": "alert",
   "he": [
    "איך נקבע זמן ההליכה שלי?",
    "לפי המרחק מהמיקום שלך לתחנה וקצב ההליכה שבחרת בהגדרות. אפשר גם ללחוץ על \"דק' הליכה\" ולקבוע מספר קבוע לכל תחנה."
   ],
   "en": [
    "How is my walking time set?",
    "From the distance between you and the stop and the walking pace in Settings. You can also tap the walking chip and set a fixed number for each stop."
   ]
  },
  {
   "t": "stops",
   "he": [
    "איפה מוצאים את מספר התחנה?",
    "על השלט בתחנה, בדרך כלל 5 ספרות. אפשר גם להיכנס ל\"לידי\" ולבחור תחנה מהמפה."
   ],
   "en": [
    "Where do I find the stop number?",
    "On the stop sign, usually 5 digits. You can also open \"Near me\" and pick a stop on the map."
   ]
  },
  {
   "t": "stops",
   "he": [
    "איך שומרים תחנה?",
    "בעמוד התחנה לוחצים על הכוכב ונותנים לה שם כמו \"בית\" או \"עבודה\". התחנות השמורות מופיעות בעמוד הבית."
   ],
   "en": [
    "How do I save a stop?",
    "On the stop page tap the star and give it a name like \"Home\" or \"Work\". Saved stops show up on the home page."
   ]
  },
  {
   "t": "app",
   "he": [
    "איך מתקינים כאפליקציה?",
    "בכרום ובאדג' יופיע כפתור התקנה. באייפון: שיתוף ואז \"הוספה למסך הבית\". אחרי ההתקנה Busly נפתחת כמו אפליקציה רגילה."
   ],
   "en": [
    "How do I install it as an app?",
    "Chrome and Edge show an install button. On iPhone: Share, then \"Add to Home Screen\". After that Busly opens like a regular app."
   ]
  },
  {
   "t": "app",
   "he": [
    "מה נשמר עליי?",
    "שום דבר לא עולה לשרת שלנו. התחנות, זמני ההליכה וההגדרות נשמרים רק במכשיר שלך, והמיקום משמש רק לחישוב המרחק."
   ],
   "en": [
    "What is stored about me?",
    "Nothing goes to a server of ours. Stops, walking times and settings stay on your device, and your location is only used to measure the distance."
   ]
  }
 ]
};
