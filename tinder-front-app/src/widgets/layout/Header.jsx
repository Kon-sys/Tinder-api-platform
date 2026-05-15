import "./style.css";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authStorage } from "../../shared/lib/authStorage";

function Header({ onOpenLogin }) {
    const navigate = useNavigate();

    const [authorized, setAuthorized] = useState(() => authStorage.isAuthenticated());
    const [userId, setUserId] = useState(() => authStorage.getUserId());

    useEffect(() => {
        const updateAuthState = () => {
            const isAuthorized = authStorage.isAuthenticated();

            setAuthorized(isAuthorized);
            setUserId(isAuthorized ? authStorage.getUserId() : null);
        };

        updateAuthState();

        window.addEventListener("auth-changed", updateAuthState);
        window.addEventListener("storage", updateAuthState);
        window.addEventListener("focus", updateAuthState);

        return () => {
            window.removeEventListener("auth-changed", updateAuthState);
            window.removeEventListener("storage", updateAuthState);
            window.removeEventListener("focus", updateAuthState);
        };
    }, []);

    const handleLogout = () => {
        authStorage.clear();
        navigate("/");
    };

    const profileLink = userId ? `/profile/${userId}` : "/profile";

    return (
        <header className="header">
            <div className="header__topbar">
                <Link to="/" className="header__logo">
                    <img
                        src="/assets/images/Logo.png"
                        alt="Логотип"
                        className="header__logo-img"
                    />
                </Link>

                <nav className="header__nav">
                    <Link to="/" className="header__link">Главная</Link>
                    <Link to="/about" className="header__link">О нас</Link>
                    <Link to="/support" className="header__link">Поддержка</Link>
                    <Link to="/security" className="header__link">Советы по безопасности</Link>
                </nav>

                <div className="header__actions">
                    {authorized ? (
                        <>

                            {authStorage.getRole() === "ROLE_ADMIN" && (
                                <Link to="/admin/analytics" className="header__admin-btn">
                                    Аналитика
                                </Link>
                            )}

                            <Link
                                to={profileLink}
                                className="header__profile-btn"
                                aria-label="Профиль"
                            >
                                👤
                            </Link>

                            <button
                                type="button"
                                onClick={handleLogout}
                                className="header__logout-btn"
                            >
                                Выйти
                            </button>
                        </>
                    ) : (
                        <button
                            type="button"
                            onClick={onOpenLogin}
                            className="header__login-btn"
                        >
                            Войти
                        </button>
                    )}
                </div>
            </div>
        </header>
    );
}

export default Header;