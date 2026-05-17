import { useEffect, useState } from 'react';
import { useParams, useLocation } from 'react-router-dom';

// ייבוא קובצי ה-Mock שיושבים בתיקיית data
import companiesMock from './data/companiesMock.json';
import profilesMock from './data/profilesMock.json';
import registrationRulesMock from './data/registrationRulesMock.json';

// הגדרת טיפוס (Type) למבנה של קישור חכם (תרחיש 2)
interface SmartToken {
  link_id: string;
  manager_id: string;
  max_clients: number;
  expiry_date: string;
}

export default function LandingPage() {
  const { companyName } = useParams<{ companyName: string }>();
  const location = useLocation();

  // סטייטים לניהול מצב הדף
  const [isValid, setIsValid] = useState<boolean | null>(null); // null מייצג מצב טעינה ראשוני
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [matchedCompany, setMatchedCompany] = useState<string>('');

  useEffect(() => {
    try {
      // 1. חילוץ הטוקן מתוך ה-Hash (למשל: #d=tokenValue)
      const hash = location.hash;
      const params = new URLSearchParams(hash.replace('#', ''));
      const token = params.get('d');

      if (!token) {
        throw new Error('קישור לא חוקי - חסר אסימון אימות (Token)');
      }

      // 2. פענוח ה-Base64 בעזרת atob המובנית בדפדפן
      const decodedString = atob(token);

      // 3. מציאת החברה הנוכחית מתוך ה-Mock לפי ה-URL (השוואה חסינת אותיות גדולות/קטנות)
      const currentCompany = companiesMock.find(
        (c) => c.name.toLowerCase() === companyName?.toLowerCase()
      );

      if (!currentCompany) {
        throw new Error(`חברה בשם "${companyName}" לא קיימת במערכת BetterChoice`);
      }

      setMatchedCompany(currentCompany.name);

      let managerId = '';

      // 4. הבחנה בין תרחיש 1 (ID פשוט) לתרחיש 2 (JSON חכם)
      if (decodedString.startsWith('{')) {
        // --- תרחיש 2: קישור חכם מוגבל ---
        const smartData: SmartToken = JSON.parse(decodedString);
        managerId = smartData.manager_id;

        // א. בדיקת תוקף זמן (Expiry)
        const expiryDate = new Date(smartData.expiry_date);
        const now = new Date();
        if (now > expiryDate) {
          throw new Error('הקישור פג תוקף! לא ניתן להירשם יותר דרך לינק זה.');
        }

        // ב. בדיקת מכסה (Cap) מול registrationRulesMock
        const rule = registrationRulesMock.find((r) => r.link_id === smartData.link_id);
        if (rule) {
          if (rule.current_count >= rule.max_slots) {
            throw new Error('ההרשמה מלאה! המכסה שהוקצתה לקישור זה התמלאה.');
          }
        }

      } else {
        // --- תרחיש 1: קישור מנהל פשוט ---
        managerId = decodedString;
      }

      // 5. בדיקת שיוך המנהל לחברה (רלוונטי לשני התרחישים)
      const managerProfile = profilesMock.find((p) => p.id === managerId);
      
      if (!managerProfile) {
        throw new Error('מנהל המערכת שהנפיק את הקישור אינו מוכר.');
      }

      if (managerProfile.company_id !== currentCompany.id) {
        throw new Error('אבטחה: קישור זה לא הונפק עבור חברה זו!');
      }

      // אם הגענו לכאן - הכל תקין לחלוטין!
      setIsValid(true);

    } catch (error: any) {
      // תפיסת כל סוגי השגיאות (פענוח כושל, פג תוקף, מכסה מלאה, רמאויות ב-URL)
      setIsValid(false);
      setErrorMessage(error.message || 'שגיאה בפענוח הקישור. ודא שהעתקת את הלינק המלא.');
    }
  }, [companyName, location.hash]);

  // מסך טעינה קצר בזמן שה-useEffect רץ
  if (isValid === null) {
    return <div style={styles.center}>בודק נתוני קישור...</div>;
  }

  // מסך שגיאה אלגנטי (מונע מסך לבן ומגן על האפליקציה מקריסה)
  if (!isValid) {
    return (
      <div style={styles.container}>
        <div style={{ ...styles.card, borderColor: '#ff4d4f' }}>
          <h2 style={{ color: '#ff4d4f' }}>🚫 הגישה נחסמה</h2>
          <p style={{ fontSize: '16px', color: '#555' }}>{errorMessage}</p>
          <small style={{ color: '#aaa' }}>BetterChoice Security Guard 🛡️</small>
        </div>
      </div>
    );
  }

  // דף הנחיתה המעוצב של החברה (במידה והכל תקין!)
  return (
    <div style={styles.container}>
      <div style={{ ...styles.card, borderColor: '#52c41a' }}>
        <span style={styles.badge}>BetterChoice SaaS</span>
        <h1 style={{ color: '#1890ff', marginBottom: '10px' }}>
          ברוכים הבאים ל-Welcome Page של {matchedCompany}!
        </h1>
        <p style={{ fontSize: '18px', color: '#333' }}>
          הקישור שלך אומת בהצלחה. מערכת ה-AI של יועץ הבריאות והתזונה שלך מוכנה להגדרה.
        </p>
        <button style={styles.button}>התחל הרשמה כעת</button>
      </div>
    </div>
  );
}

// עיצוב בסיסי ונקי ב-Inline Styles (רק כדי שייראה מעולה ומקצועי לעין)
const styles: Record<string, React.CSSProperties> = {
  center: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    fontFamily: 'sans-serif',
    fontSize: '20px',
  },
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    backgroundColor: '#f5f5f5',
    fontFamily: 'sans-serif',
    direction: 'rtl',
  },
  card: {
    backgroundColor: '#fff',
    padding: '40px',
    borderRadius: '12px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    textAlign: 'center',
    maxWidth: '500px',
    width: '100%',
    borderTop: '6px solid',
  },
  badge: {
    backgroundColor: '#e6f7ff',
    color: '#1890ff',
    padding: '4px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: 'bold',
  },
  button: {
    backgroundColor: '#1890ff',
    color: '#fff',
    border: 'none',
    padding: '12px 24px',
    borderRadius: '6px',
    fontSize: '16px',
    cursor: 'pointer',
    marginTop: '20px',
    transition: 'background 0.3s',
  },
};