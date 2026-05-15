import "./style.css";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { register as registerRequest } from "../../../shared/api/authApi";
import { createProfile } from "../../../shared/api/profileApi";
import { authStorage } from "../../../shared/lib/authStorage";
import { INTEREST_OPTIONS } from "../../../shared/constants/interests";
import { COUNTRIES } from "../../../shared/constants/countries";


function RegisterPanel({ onClose, onSwitchToLogin }) {
    const navigate = useNavigate();

    const [step, setStep] = useState(0);
    const [message, setMessage] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [countryQuery, setCountryQuery] = useState("");
    const [showCountrySuggestions, setShowCountrySuggestions] = useState(false);

    const [authRegistered, setAuthRegistered] = useState(false);

    const [form, setForm] = useState({
        login: "",
        password: "",
        confirmPassword: "",
        firstName: "",
        lastName: "",
        birthDate: "",
        country: "",
        gender: "",
        lookingFor: "",
        interests: [],
        about: "",
        avatar: null,
    });

    const avatarPreview = useMemo(() => {
        if (!form.avatar) return "";
        return URL.createObjectURL(form.avatar);
    }, [form.avatar]);

    const filteredCountries = COUNTRIES.filter((country) =>
        country.toLowerCase().includes(countryQuery.toLowerCase())
    ).slice(0, 6);

    function updateField(name, value) {
        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    }

    function toggleInterest(interestLabel) {
        setForm((prev) => {
            const alreadySelected = prev.interests.includes(interestLabel);

            if (alreadySelected) {
                return {
                    ...prev,
                    interests: prev.interests.filter((item) => item !== interestLabel),
                };
            }

            if (prev.interests.length >= 5) {
                setMessage("Можно выбрать не более 5 увлечений");
                return prev;
            }

            setMessage("");

            return {
                ...prev,
                interests: [...prev.interests, interestLabel],
            };
        });
    }

    function validateStep() {
        setMessage("");

        if (step === 0) {
            if (!form.login.trim() || !form.password || !form.confirmPassword) {
                setMessage("Заполни логин и оба поля пароля");
                return false;
            }

            if (form.login.trim().length < 5) {
                setMessage("Логин должен содержать минимум 5 символов");
                return false;
            }

            if (form.password.length < 8) {
                setMessage("Пароль должен содержать минимум 8 символов");
                return false;
            }

            if (form.password !== form.confirmPassword) {
                setMessage("Пароли не совпадают");
                return false;
            }
        }

        if (step === 1) {
            if (!form.firstName.trim() || !form.lastName.trim()) {
                setMessage("Укажи имя и фамилию");
                return false;
            }
        }

        if (step === 2) {
            if (!form.birthDate) {
                setMessage("Укажи дату рождения");
                return false;
            }
        }

        if (step === 3) {
            if (!form.country.trim()) {
                setMessage("Укажи страну");
                return false;
            } else if (!COUNTRIES.includes(form.country.trim())) {
                setMessage("Выбери страну из списка");
                return false;
            }
        }

        if (step === 4) {
            if (!form.gender || !form.lookingFor) {
                setMessage("Укажите ваш пол и кого вы ищете");
                return false;
            }
        }

        if (step === 5) {
            if (form.interests.length === 0) {
                setMessage("Выбери хотя бы одно увлечение");
                return false;
            }
        }

        if (step === 6) {
            const aboutText = form.about.trim();

            if (!aboutText) {
                setMessage("Напиши немного о себе");
                return false;
            }

            if (aboutText.length < 10) {
                setMessage("Описание должно быть хотя бы 10 символов");
                return false;
            }

            if (aboutText.length > 100) {
                setMessage("Описание не должно превышать 100 символов");
                return false;
            }
        }

        if (step === 7) {
            if (!form.avatar) {
                setMessage("Прикрепи фото профиля");
                return false;
            }
        }

        return true;
    }

    async function handleNext() {
        if (!validateStep()) return;
        if (step === 0 && !authRegistered) {
            const success = await handleAuthStep();
            if (!success) return;
        }
        if (step < 7) setStep((prev) => prev + 1);
    }

    function handlePrev() {
        setMessage("");
        if (step > 0) {
            setStep((prev) => prev - 1);
        }
    }

    async function handleAuthStep() {
        setMessage("");

        if (!validateStep()) {
            return false;
        }

        try {
            setIsSubmitting(true);

            const authData = await registerRequest({
                login: form.login.trim(),
                password: form.password,
                confirmPassword: form.confirmPassword,
            });

            if (!authData.accessToken) {
                setMessage("Не удалось создать аккаунт");
                return false;
            }

            authStorage.setAuth(authData);

            setAuthRegistered(true);
            return true;
        } catch (error) {
            console.error("Auth register error:", error);
            setMessage(error.message || "Сервер недоступен. Попробуйте позже.");
            return false;
        } finally {
            setIsSubmitting(false);
        }
    }

    async function handleRegister() {
        setMessage("");

        if (!validateStep()) {
            return;
        }

        try {
            setIsSubmitting(true);

            const accessToken = localStorage.getItem("accessToken");
            const userId = localStorage.getItem("userId");

            if (!accessToken || !userId) {
                setMessage("Сессия регистрации не найдена. Начните заново.");
                return;
            }

            if (!form.avatar) {
                setMessage("Прикрепи фото профиля");
                return;
            }

            const profileFormData = new FormData();

            profileFormData.append("userId", userId);
            profileFormData.append("firstName", form.firstName.trim());
            profileFormData.append("lastName", form.lastName.trim());
            profileFormData.append("birthDate", form.birthDate);
            profileFormData.append("country", form.country.trim());
            profileFormData.append("gender", form.gender);
            profileFormData.append("lookingFor", form.lookingFor);
            profileFormData.append("about", form.about.trim());
            profileFormData.append("interests", JSON.stringify(form.interests));
            profileFormData.append("avatar", form.avatar);

            console.log("PROFILE REQUEST DATA:");
            for (const [key, value] of profileFormData.entries()) {
                console.log(key, value);
            }

            await createProfile(profileFormData);

            localStorage.setItem("profileCreated", "true");

            onClose();
            navigate("/swipe");
        } catch (error) {
            console.error("Profile create fetch error:", error);
            setMessage(error.message || "Запрос с фронта не дошёл до сервера. Проверь CORS или gateway.");
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <div className="login-panel__position">
            <div className="login-panel__overlay" onClick={onClose}></div>

            <div className="login-panel__container register-panel__container">
                <button
                    type="button"
                    className="login-panel__back"
                    onClick={onClose}
                    aria-label="Закрыть"
                >
                    ←
                </button>

                <div className="login-panel__content">
                    <h2 className="login-panel__title">Регистрация</h2>
                    <p className="login-panel__subtitle">
                        Создай аккаунт в несколько шагов
                    </p>

                    <div className="register-panel__progress">
                        {[0, 1, 2, 3, 4, 5, 6, 7].map((item) => (
                            <span
                                key={item}
                                className={`register-panel__dot ${
                                    step === item ? "register-panel__dot--active" : ""
                                }`}
                            />
                        ))}
                    </div>

                    <div className="register-panel__viewport">
                        <div
                            className="register-panel__track"
                            style={{ transform: `translateX(-${step * 100}%)` }}
                        >
                            <div className="register-panel__slide">
                                <div className="login-panel__form">
                                    <label className="login-panel__label">
                                        Логин
                                        <input
                                            type="text"
                                            placeholder="Придумай логин"
                                            className="login-panel__input"
                                            value={form.login}
                                            onChange={(e) => updateField("login", e.target.value)}
                                        />
                                    </label>

                                    <label className="login-panel__label">
                                        Пароль
                                        <input
                                            type="password"
                                            placeholder="Придумай пароль"
                                            className="login-panel__input"
                                            value={form.password}
                                            onChange={(e) => updateField("password", e.target.value)}
                                        />
                                    </label>

                                    <label className="login-panel__label">
                                        Подтверждение пароля
                                        <input
                                            type="password"
                                            placeholder="Повтори пароль"
                                            className="login-panel__input"
                                            value={form.confirmPassword}
                                            onChange={(e) =>
                                                updateField("confirmPassword", e.target.value)
                                            }
                                        />
                                    </label>
                                </div>
                            </div>

                            <div className="register-panel__slide">
                                <div className="login-panel__form">
                                    <label className="login-panel__label">
                                        Имя
                                        <input
                                            type="text"
                                            placeholder="Например, Алекс"
                                            className="login-panel__input"
                                            value={form.firstName}
                                            onChange={(e) => updateField("firstName", e.target.value)}
                                        />
                                    </label>

                                    <label className="login-panel__label">
                                        Фамилия
                                        <input
                                            type="text"
                                            placeholder="Например, Иванов"
                                            className="login-panel__input"
                                            value={form.lastName}
                                            onChange={(e) => updateField("lastName", e.target.value)}
                                        />
                                    </label>
                                </div>
                            </div>

                            <div className="register-panel__slide">
                                <div className="login-panel__form">
                                    <label className="login-panel__label">
                                        Дата рождения
                                        <input
                                            type="date"
                                            className="login-panel__input"
                                            value={form.birthDate}
                                            onChange={(e) => updateField("birthDate", e.target.value)}
                                        />
                                    </label>
                                </div>
                            </div>

                            <div className="register-panel__slide">
                                <div className="login-panel__form">
                                    <label className="login-panel__label">
                                        Страна
                                        <div className="register-panel__country-wrap">
                                            <input
                                                type="text"
                                                placeholder="Начни вводить страну"
                                                className="login-panel__input"
                                                value={countryQuery}
                                                onChange={(e) => {
                                                    const value = e.target.value;
                                                    setCountryQuery(value);
                                                    updateField("country", value);
                                                    setShowCountrySuggestions(true);
                                                }}
                                                onFocus={() => setShowCountrySuggestions(true)}
                                            />

                                            {showCountrySuggestions && countryQuery.trim() && filteredCountries.length > 0 && (
                                                <div className="register-panel__country-list">
                                                    {filteredCountries.map((country) => (
                                                        <button
                                                            key={country}
                                                            type="button"
                                                            className="register-panel__country-item"
                                                            onClick={() => {
                                                                setCountryQuery(country);
                                                                updateField("country", country);
                                                                setShowCountrySuggestions(false);
                                                            }}
                                                        >
                                                            {country}
                                                        </button>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </label>
                                </div>
                            </div>

                            <div className="register-panel__slide">
                                <div className="login-panel__form">
                                    <div className="register-panel__choice-group">
                                        <div className="login-panel__label">Ваш пол</div>

                                        <div className="register-panel__choice-row">
                                            <button
                                                type="button"
                                                className={`register-panel__choice-card ${
                                                    form.gender === "male"
                                                        ? "register-panel__choice-card--active"
                                                        : ""
                                                }`}
                                                onClick={() => updateField("gender", "male")}
                                            >
                                                Мужской
                                            </button>

                                            <button
                                                type="button"
                                                className={`register-panel__choice-card ${
                                                    form.gender === "female"
                                                        ? "register-panel__choice-card--active"
                                                        : ""
                                                }`}
                                                onClick={() => updateField("gender", "female")}
                                            >
                                                Женский
                                            </button>
                                        </div>
                                    </div>

                                    <div className="register-panel__choice-group">
                                        <div className="login-panel__label">Кого ищете</div>

                                        <div className="register-panel__choice-row">
                                            <button
                                                type="button"
                                                className={`register-panel__choice-card ${
                                                    form.lookingFor === "male"
                                                        ? "register-panel__choice-card--active"
                                                        : ""
                                                }`}
                                                onClick={() => updateField("lookingFor", "male")}
                                            >
                                                Мужчину
                                            </button>

                                            <button
                                                type="button"
                                                className={`register-panel__choice-card ${
                                                    form.lookingFor === "female"
                                                        ? "register-panel__choice-card--active"
                                                        : ""
                                                }`}
                                                onClick={() => updateField("lookingFor", "female")}
                                            >
                                                Женщину
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="register-panel__slide">
                                <div className="login-panel__form">
                                    <div className="login-panel__label">
                                        Выберите свои увлечения
                                    </div>

                                    <p className="register-panel__hint">
                                        Можно выбрать до 5 интересов
                                    </p>

                                    <div className="register-panel__interests-grid">
                                        {INTEREST_OPTIONS.map((interest) => (
                                            <button
                                                key={interest.id}
                                                type="button"
                                                className={`register-panel__interest-card ${
                                                    form.interests.includes(interest.label)
                                                        ? "register-panel__interest-card--active"
                                                        : ""
                                                }`}
                                                onClick={() => toggleInterest(interest.label)}
                                            >
                    <span className="register-panel__interest-icon">
                        {interest.icon}
                    </span>
                                                <span className="register-panel__interest-label">
                        {interest.label}
                    </span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="register-panel__slide">
                                <div className="login-panel__form">
                                    <label className="login-panel__label">
                                        Немного о себе
                                        <textarea
                                            placeholder="Например: Люблю прогулки, книги и уютные вечера"
                                            className="register-panel__textarea"
                                            value={form.about}
                                            maxLength={180}
                                            onChange={(e) => updateField("about", e.target.value)}
                                        />
                                    </label>

                                    <div className="register-panel__textarea-meta">
                                        <span>Короткое описание для карточки профиля</span>
                                        <span>{form.about.length}/180</span>
                                    </div>
                                </div>
                            </div>

                            <div className="register-panel__slide">
                                <div className="login-panel__form">
                                    <label className="login-panel__label">
                                        Фото профиля
                                        <input
                                            type="file"
                                            accept="image/*"
                                            className="register-panel__file"
                                            onChange={(e) =>
                                                updateField("avatar", e.target.files?.[0] || null)
                                            }
                                        />
                                    </label>

                                    <div className="register-panel__upload-box">
                                        {avatarPreview ? (
                                            <img
                                                src={avatarPreview}
                                                alt="Превью профиля"
                                                className="register-panel__preview"
                                            />
                                        ) : (
                                            <span className="register-panel__upload-text">
                                                Фото пока не выбрано
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {message && (
                        <p className="login-panel__message register-panel__message">
                            {message}
                        </p>
                    )}

                    <div className="register-panel__footer">
                        <button
                            type="button"
                            className="login-panel__secondary"
                            onClick={step === 0 ? onSwitchToLogin : handlePrev}
                        >
                            {step === 0 ? "Уже есть аккаунт? Войти" : "Назад"}
                        </button>

                        {step < 7 ? (
                            <button
                                type="button"
                                className="login-panel__submit"
                                onClick={handleNext}
                                disabled={isSubmitting}
                            >
                                {isSubmitting && step === 0 ? "Проверяем..." : "Далее"}
                            </button>
                        ) : (
                            <button
                                type="button"
                                className="login-panel__submit"
                                onClick={handleRegister}
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? "Сохраняем..." : "Завершить регистрацию"}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default RegisterPanel;