import { Routes, Route } from "react-router-dom";
import MainPage from "../pages/MainPage";
import AboutPage from "../pages/AboutPage";
import SupportPage from "../pages/SupportPage";
import SecurityPage from "../pages/SecurityPage";
import SwipePage from "../pages/SwipePage.jsx";
import ProfilePage from "../pages/ProfilePage.jsx";
import LikePage from "../pages/LikePage.jsx";
import AdminAnalyticsPage from "../pages/AdminAnalyticsPage.jsx";

function App() {
    return (
        <Routes>
            <Route path="/" element={<MainPage/>}/>
            <Route path="/about" element={<AboutPage/>}/>
            <Route path="/support" element={<SupportPage/>}/>
            <Route path="/security" element={<SecurityPage/>}/>
            <Route path="/swipe" element={<SwipePage/>}/>
            <Route path="/profile" element={<ProfilePage/>}/>
            <Route path="/profile/:id" element={<ProfilePage/>}/>
            <Route path="/likes" element={<LikePage/>}/>
            <Route path="/admin/analytics" element={<AdminAnalyticsPage />} />
        </Routes>
    );
}

export default App;