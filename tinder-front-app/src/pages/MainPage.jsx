import { useState } from "react";
import Header from "../widgets/layout/Header.jsx";
import Footer from "../widgets/layout/Footer.jsx";
import LoginPanel from "../features/auth/ui/LoginPanel.jsx";
import RegisterPanel from "../features/auth/ui/RegisterPanel.jsx";
import { authStorage } from "../shared/lib/authStorage";
import "./css/style.css";

function MainPage() {
    const [authPanel, setAuthPanel] = useState(null); // null | "login" | "register"

    function handleOpenLogin() {
        setAuthPanel("login");
    }

    function handleOpenRegister() {
        setAuthPanel("register");
    }

    function handleCloseAuth() {
        setAuthPanel(null);
    }

    return (
        <main className="main">
            <Header
                isAuthenticated={authStorage.isAuthenticated()}
                onOpenLogin={handleOpenLogin}
            />

            {authPanel === "login" && (
                <LoginPanel
                    onClose={handleCloseAuth}
                    onSwitchToRegister={handleOpenRegister}
                />
            )}

            {authPanel === "register" && (
                <RegisterPanel
                    onClose={handleCloseAuth}
                    onSwitchToLogin={handleOpenLogin}
                />
            )}

            <h1>Link – связывает сердца даже дистанционно</h1>

            <div className="main-button-div">
                <button
                    type="button"
                    className="main-button"
                    onClick={handleOpenRegister}
                >
                    Создать аккаунт →
                </button>
            </div>

            <Footer />
        </main>
    );
}

export default MainPage;