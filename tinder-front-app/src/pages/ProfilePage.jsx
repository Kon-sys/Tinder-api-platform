import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import SwipeHeader from "../widgets/layout/SwipeHeader.jsx";
import { INTEREST_OPTIONS } from "../shared/constants/interests";
import { COUNTRIES } from "../shared/constants/countries";
import { authStorage } from "../shared/lib/authStorage";
import { resolveMediaUrl } from "../shared/lib/mediaUrl";
import {
    addProfilePhoto,
    deleteProfile as deleteProfileRequest,
    deleteProfilePhoto,
    getProfile,
    setMainProfilePhoto,
    updateProfile as updateProfileRequest,
} from "../shared/api/profileApi";
import "./css/ProfilePage.css";



function calculateAge(birthDate) {
    if (!birthDate) return "";

    const today = new Date();
    const birth = new Date(birthDate);

    if (Number.isNaN(birth.getTime())) {
        return "";
    }

    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
        age--;
    }

    return age;
}

function normalizeProfile(data) {
    const photosFromBackend = Array.isArray(data.photos)
        ? data.photos.filter(Boolean).map(resolveMediaUrl)
        : [];

    const mainPhoto = resolveMediaUrl(data.mainPhotoUrl || data.photo || photosFromBackend[0] || "");

    const photos = photosFromBackend.length > 0
        ? photosFromBackend
        : mainPhoto
            ? [mainPhoto]
            : [];

    return {
        userId: data.userId,
        firstName: data.firstName || "",
        lastName: data.lastName || "",
        birthDate: data.birthDate || "",
        age: data.age || calculateAge(data.birthDate),
        country: data.country || "",
        gender: data.gender || "",
        lookingFor: data.lookingFor || "",
        about: data.about || "",
        likesCount: data.likesCount ?? 0,
        interests: Array.isArray(data.interests) ? data.interests : [],
        mainPhotoUrl: mainPhoto,
        photo: mainPhoto,
        photos,
        ownProfile: Boolean(data.ownProfile),
    };
}

function ProfilePage() {
    const navigate = useNavigate();
    const params = useParams();

    const currentUserId = authStorage.getUserId();

    const routeUserId = params.userId || params.id;
    const targetUserId = routeUserId || currentUserId;

    const [profile, setProfile] = useState(null);
    const [activePhotoIndex, setActivePhotoIndex] = useState(0);
    const [activeEditor, setActiveEditor] = useState(null);

    const [countryQuery, setCountryQuery] = useState("");
    const [showCountrySuggestions, setShowCountrySuggestions] = useState(false);

    const [selectedPhotoFile, setSelectedPhotoFile] = useState(null);

    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [deleteConfirmText, setDeleteConfirmText] = useState("");

    const [draftIdentity, setDraftIdentity] = useState({
        firstName: "",
        birthDate: "",
    });
    const [draftCountry, setDraftCountry] = useState("");
    const [draftAbout, setDraftAbout] = useState("");
    const [draftInterests, setDraftInterests] = useState([]);

    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [pageError, setPageError] = useState("");
    const [editorError, setEditorError] = useState("");

    const popoverRef = useRef(null);

    const isOwnProfile = profile
        ? profile.ownProfile || String(profile.userId) === String(currentUserId)
        : false;

    const age = profile?.age || calculateAge(profile?.birthDate);

    const resolvedInterests = useMemo(() => {
        if (!profile?.interests) {
            return [];
        }

        return profile.interests
            .slice(0, 5)
            .map((interestId) => {
                const found = INTEREST_OPTIONS.find((item) => item.id === interestId);

                if (found) {
                    return found;
                }

                return {
                    id: interestId,
                    label: interestId,
                    icon: "•",
                };
            });
    }, [profile?.interests]);

    const filteredCountries = COUNTRIES.filter((country) =>
        country.toLowerCase().includes(countryQuery.toLowerCase())
    ).slice(0, 6);

    async function loadProfile() {
        if (!targetUserId) {
            setIsLoading(false);
            setPageError("Не найден userId. Войдите в аккаунт заново.");
            return;
        }

        try {
            setIsLoading(true);
            setPageError("");

            const data = await getProfile(targetUserId, currentUserId);

            const normalizedProfile = normalizeProfile(data);

            setProfile(normalizedProfile);
            setActivePhotoIndex(0);

            setDraftIdentity({
                firstName: normalizedProfile.firstName,
                birthDate: normalizedProfile.birthDate,
            });
            setDraftCountry(normalizedProfile.country);
            setCountryQuery(normalizedProfile.country);
            setDraftAbout(normalizedProfile.about);
            setDraftInterests(normalizedProfile.interests);
        } catch (error) {
            console.error("Load profile error:", error);
            setPageError(error.message || "Ошибка загрузки профиля");
        } finally {
            setIsLoading(false);
        }
    }

    useEffect(() => {
        loadProfile();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [targetUserId]);

    useEffect(() => {
        function handleClickOutside(event) {
            if (popoverRef.current && !popoverRef.current.contains(event.target)) {
                setActiveEditor(null);
                setShowCountrySuggestions(false);
                setEditorError("");
            }
        }

        if (activeEditor) {
            document.addEventListener("mousedown", handleClickOutside);
        }

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [activeEditor]);

    useEffect(() => {
        if (!profile?.photos?.length) {
            setActivePhotoIndex(0);
            return;
        }

        if (activePhotoIndex >= profile.photos.length) {
            setActivePhotoIndex(0);
        }
    }, [profile?.photos?.length, activePhotoIndex]);

    function handlePrevPhoto() {
        if (!profile?.photos?.length) return;

        setActivePhotoIndex((prev) =>
            prev === 0 ? profile.photos.length - 1 : prev - 1
        );
    }

    function handleNextPhoto() {
        if (!profile?.photos?.length) return;

        setActivePhotoIndex((prev) =>
            prev === profile.photos.length - 1 ? 0 : prev + 1
        );
    }

    function openEditor(editorName) {
        if (!isOwnProfile || !profile) return;

        setEditorError("");

        if (editorName === "identity") {
            setDraftIdentity({
                firstName: profile.firstName,
                birthDate: profile.birthDate,
            });
        }

        if (editorName === "country") {
            setDraftCountry(profile.country);
            setCountryQuery(profile.country);
            setShowCountrySuggestions(false);
        }

        if (editorName === "about") {
            setDraftAbout(profile.about);
        }

        if (editorName === "interests") {
            setDraftInterests(profile.interests);
        }

        if (editorName === "photos") {
            setSelectedPhotoFile(null);
        }

        setActiveEditor((prev) => (prev === editorName ? null : editorName));
    }

    async function updateProfile(payload) {
        if (!profile?.userId) return;

        try {
            setIsSaving(true);
            setEditorError("");

            const data = await updateProfileRequest(profile.userId, payload);

            const normalizedProfile = normalizeProfile(data);
            setProfile(normalizedProfile);

            setActiveEditor(null);
        } catch (error) {
            console.error("Update profile error:", error);
            setEditorError(error.message || "Ошибка сохранения");
        } finally {
            setIsSaving(false);
        }
    }

    function saveIdentity() {
        const firstName = draftIdentity.firstName.trim();

        if (!firstName) {
            setEditorError("Имя не может быть пустым");
            return;
        }

        if (!draftIdentity.birthDate) {
            setEditorError("Укажите дату рождения");
            return;
        }

        updateProfile({
            firstName,
            birthDate: draftIdentity.birthDate,
        });
    }

    function saveCountry() {
        const country = draftCountry.trim();

        if (!country) {
            setEditorError("Страна не может быть пустой");
            return;
        }

        updateProfile({
            country,
        });
    }

    function saveAbout() {
        const about = draftAbout.trim();

        if (about.length < 10) {
            setEditorError("Описание должно быть минимум 10 символов");
            return;
        }

        if (about.length > 220) {
            setEditorError("Описание должно быть максимум 220 символов");
            return;
        }

        updateProfile({
            about,
        });
    }

    function toggleInterest(interestId) {
        setDraftInterests((prev) => {
            const exists = prev.includes(interestId);

            if (exists) {
                return prev.filter((item) => item !== interestId);
            }

            if (prev.length >= 5) {
                return prev;
            }

            return [...prev, interestId];
        });
    }

    function saveInterests() {
        if (draftInterests.length === 0) {
            setEditorError("Выберите хотя бы один интерес");
            return;
        }

        updateProfile({
            interests: draftInterests.slice(0, 5),
        });
    }

    async function uploadProfilePhoto() {
        if (!profile?.userId) return;

        if (!selectedPhotoFile) {
            setEditorError("Выберите файл");
            return;
        }

        if (profile.photos.length >= 5) {
            setEditorError("Можно загрузить не более 5 фотографий");
            return;
        }

        try {
            setIsSaving(true);
            setEditorError("");

            const formData = new FormData();
            formData.append("photo", selectedPhotoFile);

            const data = await addProfilePhoto(profile.userId, formData);
            const normalizedProfile = normalizeProfile(data);

            setProfile(normalizedProfile);
            setSelectedPhotoFile(null);
        } catch (error) {
            console.error("Upload profile photo error:", error);
            setEditorError(error.message || "Ошибка загрузки фото");
        } finally {
            setIsSaving(false);
        }
    }

    async function makePhotoMain(photoUrl) {
        if (!profile?.userId || !photoUrl) return;

        try {
            setIsSaving(true);
            setEditorError("");

            const data = await setMainProfilePhoto(profile.userId, photoUrl);
            const normalizedProfile = normalizeProfile(data);

            setProfile(normalizedProfile);
            setActivePhotoIndex(0);
        } catch (error) {
            console.error("Set main photo error:", error);
            setEditorError(error.message || "Ошибка выбора главного фото");
        } finally {
            setIsSaving(false);
        }
    }

    async function removeProfilePhoto(photoUrl) {
        if (!profile?.userId || !photoUrl) return;

        try {
            setIsSaving(true);
            setEditorError("");

            const data = await deleteProfilePhoto(profile.userId, photoUrl);
            const normalizedProfile = normalizeProfile(data);

            setProfile(normalizedProfile);
            setActivePhotoIndex(0);
        } catch (error) {
            console.error("Delete profile photo error:", error);
            setEditorError(error.message || "Ошибка удаления фото");
        } finally {
            setIsSaving(false);
        }
    }

    function handleDeleteProfileClick() {
        setIsDeleteModalOpen(true);
        setDeleteConfirmText("");
    }

    function handleCloseDeleteModal() {
        setIsDeleteModalOpen(false);
        setDeleteConfirmText("");
    }

    async function handleConfirmDeleteProfile() {
        if (deleteConfirmText.trim() !== "УДАЛИТЬ" || !profile?.userId) return;

        try {
            setIsSaving(true);

            await deleteProfileRequest(profile.userId);

            localStorage.removeItem("profileCreated");

            setIsDeleteModalOpen(false);
            setDeleteConfirmText("");

            navigate("/");
        } catch (error) {
            console.error("Delete profile error:", error);
            setPageError(error.message || "Ошибка удаления анкеты");
        } finally {
            setIsSaving(false);
        }
    }

    if (isLoading) {
        return (
            <div className="profile-page">
                <SwipeHeader />
                <div className="profile-page__content">
                    <div className="profile-section">
                        <h2 className="profile-section__title">Загрузка профиля...</h2>
                    </div>
                </div>
            </div>
        );
    }

    if (pageError && !profile) {
        return (
            <div className="profile-page">
                <SwipeHeader />
                <div className="profile-page__content">
                    <div className="profile-section">
                        <h2 className="profile-section__title">Не удалось открыть профиль</h2>
                        <p className="profile-section__about-text">{pageError}</p>

                        <button
                            type="button"
                            className="profile-editor-form__button profile-editor-form__button--primary"
                            onClick={loadProfile}
                        >
                            Повторить
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    if (!profile) {
        return null;
    }

    return (
        <div className="profile-page">
            <SwipeHeader />

            <div className="profile-page__content">
                {pageError && (
                    <div className="profile-section">
                        <p className="profile-section__about-text">{pageError}</p>
                    </div>
                )}

                <div className="profile-layout">
                    <div className="profile-gallery">
                        <div className="profile-gallery__header">
                            <h2 className="profile-gallery__title">Фотографии</h2>

                            {isOwnProfile && (
                                <button
                                    type="button"
                                    className="profile-edit-button"
                                    onClick={() => openEditor("photos")}
                                >
                                    ✎
                                </button>
                            )}
                        </div>

                        <div className="profile-gallery__main-wrap">
                            {profile.photos.length > 0 ? (
                                <img
                                    src={profile.photos[activePhotoIndex]}
                                    alt={`${profile.firstName} ${activePhotoIndex + 1}`}
                                    className="profile-gallery__main-photo"
                                />
                            ) : (
                                <div className="profile-gallery__empty">
                                    Нет фотографий
                                </div>
                            )}
                        </div>

                        <div className="profile-gallery__thumbs-block">
                            <button
                                type="button"
                                className="profile-gallery__nav-btn"
                                onClick={handlePrevPhoto}
                                disabled={profile.photos.length <= 1}
                            >
                                ‹
                            </button>

                            <div className="profile-gallery__thumbs">
                                {profile.photos.slice(0, 5).map((photo, index) => (
                                    <button
                                        type="button"
                                        key={photo}
                                        className={`profile-gallery__thumb ${
                                            activePhotoIndex === index ? "is-active" : ""
                                        }`}
                                        onClick={() => setActivePhotoIndex(index)}
                                    >
                                        <img
                                            src={photo}
                                            alt={`thumb-${index + 1}`}
                                            className="profile-gallery__thumb-image"
                                        />
                                    </button>
                                ))}
                            </div>

                            <button
                                type="button"
                                className="profile-gallery__nav-btn"
                                onClick={handleNextPhoto}
                                disabled={profile.photos.length <= 1}
                            >
                                ›
                            </button>
                        </div>

                        <div className="profile-gallery__stats">
                            <div className="profile-gallery__likes">
                                <span className="profile-gallery__likes-icon">❤</span>
                                <span className="profile-gallery__likes-text">
                                    {profile.likesCount} лайков
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="profile-info">
                        <div className="profile-info__top">
                            <div className="profile-info__identity-block">
                                <div className="profile-info__row profile-info__row--identity">
                                    <h1 className="profile-info__name">
                                        {profile.firstName}{age ? `, ${age}` : ""}
                                    </h1>

                                    {isOwnProfile && (
                                        <button
                                            type="button"
                                            className="profile-edit-button"
                                            onClick={() => openEditor("identity")}
                                        >
                                            ✎
                                        </button>
                                    )}
                                </div>

                                <div className="profile-info__row profile-info__row--location">
                                    <div className="profile-info__location">
                                        <span className="profile-info__location-icon">📍</span>
                                        <span className="profile-info__location-text">
                                            {profile.country || "Страна не указана"}
                                        </span>
                                    </div>

                                    {isOwnProfile && (
                                        <button
                                            type="button"
                                            className="profile-edit-button"
                                            onClick={() => openEditor("country")}
                                        >
                                            ✎
                                        </button>
                                    )}
                                </div>
                            </div>

                            {isOwnProfile && (
                                <button
                                    type="button"
                                    className="profile-danger-button"
                                    onClick={handleDeleteProfileClick}
                                >
                                    Удалить анкету
                                </button>
                            )}
                        </div>

                        <div className="profile-section">
                            <div className="profile-section__header">
                                <h2 className="profile-section__title">О себе</h2>

                                {isOwnProfile && (
                                    <button
                                        type="button"
                                        className="profile-edit-button"
                                        onClick={() => openEditor("about")}
                                    >
                                        ✎
                                    </button>
                                )}
                            </div>

                            <p className="profile-section__about-text">
                                {profile.about || "Описание пока не добавлено"}
                            </p>
                        </div>

                        <div className="profile-section">
                            <div className="profile-section__header">
                                <h2 className="profile-section__title">Интересы</h2>

                                {isOwnProfile && (
                                    <button
                                        type="button"
                                        className="profile-edit-button"
                                        onClick={() => openEditor("interests")}
                                    >
                                        ✎
                                    </button>
                                )}
                            </div>

                            <div className="profile-section__interests">
                                {resolvedInterests.length > 0 ? (
                                    resolvedInterests.map((interest) => (
                                        <div className="profile-interest" key={interest.id}>
                                            <span className="profile-interest__icon">
                                                {interest.icon}
                                            </span>
                                            <span className="profile-interest__text">
                                                {interest.label}
                                            </span>
                                        </div>
                                    ))
                                ) : (
                                    <p className="profile-section__about-text">
                                        Интересы пока не выбраны
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {isOwnProfile && activeEditor && (
                    <div className="profile-editor-overlay">
                        <div className="profile-editor-popover" ref={popoverRef}>
                            <div className="profile-editor-popover__top">
                                <h3 className="profile-editor-popover__title">
                                    {activeEditor === "identity" && "Редактировать имя и дату рождения"}
                                    {activeEditor === "country" && "Редактировать страну"}
                                    {activeEditor === "about" && "Редактировать описание"}
                                    {activeEditor === "interests" && "Редактировать интересы"}
                                    {activeEditor === "photos" && "Главное фото профиля"}
                                </h3>

                                <button
                                    type="button"
                                    className="profile-editor-popover__close"
                                    onClick={() => {
                                        setActiveEditor(null);
                                        setEditorError("");
                                    }}
                                >
                                    ✕
                                </button>
                            </div>

                            {editorError && (
                                <div className="profile-editor-form__hint">
                                    {editorError}
                                </div>
                            )}

                            {activeEditor === "identity" && (
                                <div className="profile-editor-form">
                                    <label className="profile-editor-form__label">
                                        Имя
                                        <input
                                            type="text"
                                            className="profile-editor-form__input"
                                            value={draftIdentity.firstName}
                                            onChange={(e) =>
                                                setDraftIdentity((prev) => ({
                                                    ...prev,
                                                    firstName: e.target.value,
                                                }))
                                            }
                                        />
                                    </label>

                                    <label className="profile-editor-form__label">
                                        Дата рождения
                                        <input
                                            type="date"
                                            className="profile-editor-form__input"
                                            value={draftIdentity.birthDate}
                                            onChange={(e) =>
                                                setDraftIdentity((prev) => ({
                                                    ...prev,
                                                    birthDate: e.target.value,
                                                }))
                                            }
                                        />
                                    </label>

                                    <div className="profile-editor-form__actions">
                                        <button
                                            type="button"
                                            className="profile-editor-form__button profile-editor-form__button--ghost"
                                            onClick={() => setActiveEditor(null)}
                                            disabled={isSaving}
                                        >
                                            Отмена
                                        </button>

                                        <button
                                            type="button"
                                            className="profile-editor-form__button profile-editor-form__button--primary"
                                            onClick={saveIdentity}
                                            disabled={isSaving}
                                        >
                                            {isSaving ? "Сохраняем..." : "Сохранить"}
                                        </button>
                                    </div>
                                </div>
                            )}

                            {activeEditor === "country" && (
                                <div className="profile-editor-form">
                                    <label className="profile-editor-form__label">
                                        Страна
                                        <div className="profile-editor-form__relative">
                                            <input
                                                type="text"
                                                className="profile-editor-form__input"
                                                value={countryQuery}
                                                onChange={(e) => {
                                                    setCountryQuery(e.target.value);
                                                    setDraftCountry(e.target.value);
                                                    setShowCountrySuggestions(true);
                                                }}
                                                onFocus={() => setShowCountrySuggestions(true)}
                                            />

                                            {showCountrySuggestions && filteredCountries.length > 0 && (
                                                <div className="profile-editor-form__suggestions">
                                                    {filteredCountries.map((country) => (
                                                        <button
                                                            type="button"
                                                            key={country}
                                                            className="profile-editor-form__suggestion"
                                                            onClick={() => {
                                                                setCountryQuery(country);
                                                                setDraftCountry(country);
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

                                    <div className="profile-editor-form__actions">
                                        <button
                                            type="button"
                                            className="profile-editor-form__button profile-editor-form__button--ghost"
                                            onClick={() => setActiveEditor(null)}
                                            disabled={isSaving}
                                        >
                                            Отмена
                                        </button>

                                        <button
                                            type="button"
                                            className="profile-editor-form__button profile-editor-form__button--primary"
                                            onClick={saveCountry}
                                            disabled={isSaving}
                                        >
                                            {isSaving ? "Сохраняем..." : "Сохранить"}
                                        </button>
                                    </div>
                                </div>
                            )}

                            {activeEditor === "about" && (
                                <div className="profile-editor-form">
                                    <label className="profile-editor-form__label">
                                        О себе
                                        <textarea
                                            className="profile-editor-form__textarea"
                                            value={draftAbout}
                                            maxLength={220}
                                            onChange={(e) => setDraftAbout(e.target.value)}
                                        />
                                    </label>

                                    <div className="profile-editor-form__meta">
                                        <span>{draftAbout.length}/220</span>
                                    </div>

                                    <div className="profile-editor-form__actions">
                                        <button
                                            type="button"
                                            className="profile-editor-form__button profile-editor-form__button--ghost"
                                            onClick={() => setActiveEditor(null)}
                                            disabled={isSaving}
                                        >
                                            Отмена
                                        </button>

                                        <button
                                            type="button"
                                            className="profile-editor-form__button profile-editor-form__button--primary"
                                            onClick={saveAbout}
                                            disabled={isSaving}
                                        >
                                            {isSaving ? "Сохраняем..." : "Сохранить"}
                                        </button>
                                    </div>
                                </div>
                            )}

                            {activeEditor === "interests" && (
                                <div className="profile-editor-form">
                                    <div className="profile-editor-form__hint">
                                        Можно выбрать до 5 интересов
                                    </div>

                                    <div className="profile-editor-form__interests-grid">
                                        {INTEREST_OPTIONS.map((interest) => (
                                            <button
                                                type="button"
                                                key={interest.id}
                                                className={`profile-editor-interest-card ${
                                                    draftInterests.includes(interest.id)
                                                        ? "profile-editor-interest-card--active"
                                                        : ""
                                                }`}
                                                onClick={() => toggleInterest(interest.id)}
                                            >
                                                <span className="profile-editor-interest-card__icon">
                                                    {interest.icon}
                                                </span>
                                                <span className="profile-editor-interest-card__label">
                                                    {interest.label}
                                                </span>
                                            </button>
                                        ))}
                                    </div>

                                    <div className="profile-editor-form__actions">
                                        <button
                                            type="button"
                                            className="profile-editor-form__button profile-editor-form__button--ghost"
                                            onClick={() => setActiveEditor(null)}
                                            disabled={isSaving}
                                        >
                                            Отмена
                                        </button>

                                        <button
                                            type="button"
                                            className="profile-editor-form__button profile-editor-form__button--primary"
                                            onClick={saveInterests}
                                            disabled={isSaving}
                                        >
                                            {isSaving ? "Сохраняем..." : "Сохранить"}
                                        </button>
                                    </div>
                                </div>
                            )}

                            {activeEditor === "photos" && (
                                <div className="profile-editor-form">
                                    <div className="profile-photo-manager">
                                        <div className="profile-editor-form__hint">
                                            Можно загрузить до 5 фотографий. Новое фото не становится главным автоматически.
                                        </div>

                                        <div className="profile-photo-manager__grid">
                                            {profile.photos.map((photo, index) => {
                                                const isMain = photo === profile.mainPhotoUrl;

                                                return (
                                                    <div
                                                        className={`profile-photo-manager__card ${
                                                            isMain ? "profile-photo-manager__card--main" : ""
                                                        }`}
                                                        key={photo}
                                                    >
                                                        <div className="profile-photo-manager__image-wrap">
                                                            <img
                                                                src={photo}
                                                                alt={`profile-photo-${index + 1}`}
                                                                className="profile-photo-manager__image"
                                                            />

                                                            {isMain && (
                                                                <div className="profile-photo-manager__badge">
                                                                    Главное
                                                                </div>
                                                            )}
                                                        </div>

                                                        <div className="profile-photo-manager__actions">
                                                            <button
                                                                type="button"
                                                                className="profile-photo-manager__action"
                                                                onClick={() => makePhotoMain(photo)}
                                                                disabled={isSaving || isMain}
                                                            >
                                                                {isMain ? "Уже главное" : "Сделать главной"}
                                                            </button>

                                                            <button
                                                                type="button"
                                                                className="profile-photo-manager__action profile-photo-manager__action--danger"
                                                                onClick={() => removeProfilePhoto(photo)}
                                                                disabled={isSaving || profile.photos.length <= 1}
                                                            >
                                                                Удалить
                                                            </button>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>

                                        <div className="profile-photo-manager__add">
                                            <label className="profile-editor-form__label">
                                                Добавить фото
                                                <input
                                                    type="file"
                                                    accept="image/jpeg,image/png,image/webp"
                                                    className="profile-editor-form__input"
                                                    disabled={profile.photos.length >= 5}
                                                    onChange={(e) =>
                                                        setSelectedPhotoFile(e.target.files?.[0] || null)
                                                    }
                                                />
                                            </label>

                                            <button
                                                type="button"
                                                className="profile-editor-form__button profile-editor-form__button--primary"
                                                onClick={uploadProfilePhoto}
                                                disabled={isSaving || !selectedPhotoFile || profile.photos.length >= 5}
                                            >
                                                {isSaving ? "Загружаем..." : "Добавить фото"}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {isOwnProfile && isDeleteModalOpen && (
                    <div className="profile-delete-modal-overlay">
                        <div className="profile-delete-modal">
                            <div className="profile-delete-modal__top">
                                <h3 className="profile-delete-modal__title">
                                    Подтверждение удаления
                                </h3>

                                <button
                                    type="button"
                                    className="profile-delete-modal__close"
                                    onClick={handleCloseDeleteModal}
                                >
                                    ✕
                                </button>
                            </div>

                            <p className="profile-delete-modal__text">
                                Это действие нельзя отменить.
                                <br />
                                Чтобы удалить анкету, введите:
                            </p>

                            <div className="profile-delete-modal__code">
                                УДАЛИТЬ
                            </div>

                            <input
                                type="text"
                                className="profile-delete-modal__input"
                                value={deleteConfirmText}
                                onChange={(e) => setDeleteConfirmText(e.target.value)}
                                placeholder="Введите слово подтверждения"
                            />

                            <div className="profile-delete-modal__actions">
                                <button
                                    type="button"
                                    className="profile-delete-modal__button profile-delete-modal__button--ghost"
                                    onClick={handleCloseDeleteModal}
                                    disabled={isSaving}
                                >
                                    Отмена
                                </button>

                                <button
                                    type="button"
                                    className="profile-delete-modal__button profile-delete-modal__button--danger"
                                    onClick={handleConfirmDeleteProfile}
                                    disabled={deleteConfirmText.trim() !== "УДАЛИТЬ" || isSaving}
                                >
                                    {isSaving ? "Удаляем..." : "Удалить"}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default ProfilePage;