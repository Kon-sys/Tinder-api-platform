import "./style.css";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login as loginRequest } from "../../../shared/api/authApi";
import { authStorage } from "../../../shared/lib/authStorage";

function LoginPanel({ onClose, onSwitchToRegister }) {
    const navigate = useNavigate();

    const [login, setLogin] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    function validateForm() {
        const trimmedLogin = login.trim();

        if (!trimmedLogin && !password) {
            setMessage("Заполните поля");
            return false;
        }

        if (!trimmedLogin) {
            setMessage("Введите логин");
            return false;
        }

        if (!password.trim()) {
            setMessage("Введите пароль");
            return false;
        }

        if (trimmedLogin.length < 5) {
            setMessage("Логин должен содержать минимум 5 символов");
            return false;
        }

        if (password.length < 8) {
            setMessage("Пароль должен содержать минимум 8 символов");
            return false;
        }

        return true;
    }

    async function handleLogin() {
        setMessage("");

        if (!validateForm()) {
            return;
        }
        try {
            setIsLoading(true);

            const data = await loginRequest({
                login: login.trim(),
                password,
            });

            if (data.accessToken) {
                authStorage.setAuth(data);

                const role = authStorage.getRole();

                onClose();

                if (role === "ROLE_ADMIN") {
                    navigate("/admin/analytics", { replace: true });
                    return;
                }

                navigate("/swipe", { replace: true });
            } else {
                setMessage(data.message || "Не удалось войти");
            }
        } catch (error) {
            console.error("Login error:", error);
            setMessage(error.message || "Сервер недоступен. Попробуйте позже.");
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="login-panel__position">
            <div className="login-panel__overlay" onClick={onClose}></div>

            <div className="login-panel__container">
                <button
                    type="button"
                    className="login-panel__back"
                    onClick={onClose}
                    aria-label="Закрыть"
                >
                    ←
                </button>

                <div className="login-panel__content">
                    <h2 className="login-panel__title">Вход</h2>
                    <p className="login-panel__subtitle">
                        Добро пожаловать обратно
                    </p>

                    <div className="login-panel__form">
                        <label className="login-panel__label">
                            Логин
                            <input
                                type="text"
                                placeholder="Введите логин"
                                className="login-panel__input"
                                value={login}
                                onChange={(e) => setLogin(e.target.value)}
                            />
                        </label>

                        <label className="login-panel__label">
                            Пароль
                            <input
                                type="password"
                                placeholder="Введите пароль"
                                className="login-panel__input"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </label>

                        {message && (
                            <p className="login-panel__message">{message}</p>
                        )}

                        <button
                            type="button"
                            className="login-panel__submit"
                            onClick={handleLogin}
                            disabled={isLoading}
                        >
                            {isLoading ? "Входим..." : "Войти"}
                        </button>

                        <div className="login-panel__divider">
                            <span>или</span>
                        </div>

                        <button
                            type="button"
                            className="login-panel__secondary"
                            onClick={onSwitchToRegister}
                        >
                            Создать аккаунт
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default LoginPanel;