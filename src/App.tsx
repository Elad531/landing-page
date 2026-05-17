import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './LandingPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* הנתיב הדינמי שמקבל את שם החברה כפרמטר */}
        <Route path="/landing/:companyName" element={<LandingPage />} />
        
        {/* ניתוב ברירת מחדל למקרה שמישהו סתם נכנס לדף הבית */}
        <Route path="*" element={
          <div style={{ padding: '20px', textAlign: 'center', fontFamily: 'sans-serif' }}>
            <h1>ברוכים הבאים ל-BetterChoice SaaS</h1>
            <p>נא להשתמש בלינק הרשמה ייעודי.</p>
          </div>
        } />
      </Routes>
    </BrowserRouter>
  );
}

export default App;