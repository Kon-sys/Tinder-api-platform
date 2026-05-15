import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import SwipeHeader from "../widgets/layout/SwipeHeader.jsx";
import "./css/LikesPage.css";
import { getLikedYou, sendSwipe } from "../shared/api/swipeApi";
import { authStorage } from "../shared/lib/authStorage";
import { resolveMediaUrl } from "../shared/lib/mediaUrl";
import { INTEREST_OPTIONS } from "../shared/constants/interests";

const SWIPE_THRESHOLD = 80;

function normalizeCard(profile) {
    return {
        id: profile.userId || profile.id,
        userId: profile.userId || profile.id,
        name: profile.name || profile.firstName || "Пользователь",
        age: profile.age || "",
        country: profile.country || "",
        photo: resolveMediaUrl(profile.photo || profile.mainPhotoUrl),
        about: profile.about || "Пользователь пока не добавил описание.",
        interests: Array.isArray(profile.interests) ? profile.interests : [],
    };
}

const LikesPage = () => {
    const navigate = useNavigate();
    const currentUserId = authStorage.getUserId();
    const [profiles, setProfiles] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [dragOffset, setDragOffset] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    const pointerStartX = useRef(null);
    const currentProfile = profiles.length > 0 ? profiles[currentIndex] : null;

    const visibleInterests = useMemo(() => {
        if (!currentProfile) return [];

        return currentProfile.interests
            .slice(0, 5)
            .map((interestId) => INTEREST_OPTIONS.find((item) => item.id === interestId || item.label === interestId))
            .filter(Boolean);
    }, [currentProfile]);

    const firstRow = visibleInterests.slice(0, 3);
    const secondRow = visibleInterests.slice(3, 5);

    async function loadProfiles() {
        if (!currentUserId) {
            setError("Не найден userId. Войдите в аккаунт заново.");
            setIsLoading(false);
            return;
        }

        try {
            setIsLoading(true);
            setError("");
            const data = await getLikedYou(30);
            setProfiles(Array.isArray(data) ? data.map(normalizeCard) : []);
            setCurrentIndex(0);
        } catch (loadError) {
            console.error("Load liked profiles error:", loadError);
            setError(loadError.message || "Не удалось загрузить лайки");
        } finally {
            setIsLoading(false);
        }
    }

    useEffect(() => {
        loadProfiles();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [currentUserId]);

    function goToNextProfile(updatedProfiles) {
        if (updatedProfiles.length === 0) {
            setCurrentIndex(0);
            return;
        }

        setCurrentIndex((prev) => (prev >= updatedProfiles.length ? 0 : prev));
    }

    function removeCurrentProfile() {
        if (!currentProfile) return;
        const updatedProfiles = profiles.filter((item) => item.id !== currentProfile.id);
        setProfiles(updatedProfiles);
        goToNextProfile(updatedProfiles);
        setDragOffset(0);
    }

    async function handleSwipe(type) {
        if (!currentProfile) return;
        try {
            await sendSwipe(currentProfile.userId, type);
            removeCurrentProfile();
        } catch (swipeError) {
            console.error("Like page swipe error:", swipeError);
            setError(swipeError.message || "Не удалось отправить действие");
        }
    }

    function handleInfo() {
        if (!currentProfile) return;
        navigate(`/profile/${currentProfile.userId}`);
    }

    function handlePointerStart(clientX) {
        pointerStartX.current = clientX;
    }

    function handlePointerMove(clientX) {
        if (pointerStartX.current === null) return;
        setDragOffset(clientX - pointerStartX.current);
    }

    function handlePointerEnd(clientX) {
        if (pointerStartX.current === null) return;

        const deltaX = clientX - pointerStartX.current;

        if (Math.abs(deltaX) >= SWIPE_THRESHOLD) {
            removeCurrentProfile();
        } else {
            setDragOffset(0);
        }

        pointerStartX.current = null;
    }

    return (
        <div className="likes-page">
            <SwipeHeader />

            <div className="likes-page__container">
                <div className="likes-sidebar">
                    <div className="likes-sidebar__title-wrap">
                        <h2 className="likes-sidebar__title">Кто тебя лайкнул</h2>
                    </div>

                    <div className="likes-sidebar__content">
                        {isLoading ? (
                            <div className="likes-sidebar__empty">Загрузка...</div>
                        ) : profiles.length > 0 ? (
                            <>
                                <p className="likes-sidebar__text">Здесь отображаются люди, которым ты понравился.</p>

                                <div className="likes-sidebar__count">Осталось: <span>{profiles.length}</span></div>

                                <div className="likes-sidebar__mini-list">
                                    {profiles.slice(0, 5).map((profile, index) => (
                                        <div key={profile.id} className={`likes-sidebar__mini-card ${index === currentIndex ? "likes-sidebar__mini-card--active" : ""}`}>
                                            <img src={profile.photo} alt={profile.name} className="likes-sidebar__mini-card-image" />
                                            <div className="likes-sidebar__mini-card-info">
                                                <span className="likes-sidebar__mini-card-name">{profile.name}, {profile.age}</span>
                                                <span className="likes-sidebar__mini-card-country">{profile.country}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </>
                        ) : (
                            <div className="likes-sidebar__empty">Пока никто не поставил лайк.</div>
                        )}
                    </div>
                </div>

                <div className="likes-main">
                    {error && (
                        <div className="likes-empty-card">
                            <h3>Не удалось загрузить лайки</h3>
                            <p>{error}</p>
                            <button type="button" className="likes-empty-card__button" onClick={loadProfiles}>Повторить</button>
                        </div>
                    )}

                    {!error && currentProfile ? (
                        <div className="likes-card-container">
                            <div
                                className="likes-card"
                                style={{
                                    transform: `translateX(${dragOffset}px) rotate(${dragOffset * 0.02}deg)`,
                                    transition: pointerStartX.current === null ? "transform 0.22s ease" : "none",
                                }}
                                onMouseDown={(e) => handlePointerStart(e.clientX)}
                                onMouseMove={(e) => handlePointerMove(e.clientX)}
                                onMouseUp={(e) => handlePointerEnd(e.clientX)}
                                onMouseLeave={(e) => {
                                    if (pointerStartX.current !== null) handlePointerEnd(e.clientX);
                                }}
                                onTouchStart={(e) => handlePointerStart(e.touches[0].clientX)}
                                onTouchMove={(e) => handlePointerMove(e.touches[0].clientX)}
                                onTouchEnd={(e) => {
                                    const touch = e.changedTouches[0];
                                    if (touch) handlePointerEnd(touch.clientX);
                                }}
                            >
                                <div className="likes-card__left">
                                    <img src={currentProfile.photo} alt={currentProfile.name} className="likes-card__image" />

                                    <div className="likes-card__actions">
                                        <button type="button" className="likes-card__action likes-card__action--dislike" onClick={() => handleSwipe("PASS")} aria-label="Дизлайк">
                                            <img src="/assets/images/dislike.png" alt="Дизлайк" className="likes-card__action-icon" />
                                        </button>

                                        <button type="button" className="likes-card__action likes-card__action--info" onClick={handleInfo} aria-label="Подробнее">
                                            <img src="/assets/images/info.png" alt="Подробнее" className="likes-card__action-icon" />
                                        </button>

                                        <button type="button" className="likes-card__action likes-card__action--like" onClick={() => handleSwipe("LIKE")} aria-label="Лайк">
                                            <img src="/assets/images/like.png" alt="Лайк" className="likes-card__action-icon" />
                                        </button>
                                    </div>
                                </div>

                                <div className="likes-card__right">
                                    <div className="likes-card__header">
                                        <h2 className="likes-card__name">{currentProfile.name}, {currentProfile.age}</h2>
                                    </div>

                                    <div className="likes-card__about-interest"><h2 className="likes-card__about__title">Интересы</h2></div>

                                    <div className="likes-card__interests">
                                        <div className="likes-card__interests-row">
                                            {firstRow.map((interest) => (
                                                <div className="likes-card__tag" key={interest.id}>
                                                    <span className="likes-card__tag-icon">{interest.icon}</span>
                                                    <span className="likes-card__tag-text">{interest.label}</span>
                                                </div>
                                            ))}
                                        </div>

                                        {secondRow.length > 0 && (
                                            <div className="likes-card__interests-row likes-card__interests-row--second">
                                                {secondRow.map((interest) => (
                                                    <div className="likes-card__tag" key={interest.id}>
                                                        <span className="likes-card__tag-icon">{interest.icon}</span>
                                                        <span className="likes-card__tag-text">{interest.label}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    <div className="likes-card__location">
                                        <img src="/assets/images/location-icon.png" alt="Локация" className="likes-card__location-icon" />
                                        <span className="likes-card__location-text">{currentProfile.country}</span>
                                    </div>

                                    <div className="likes-card__about">
                                        <h5 className="likes-card__about-title">О себе</h5>
                                        <div className="likes-card__about-text-container"><p className="likes-card__about-text">{currentProfile.about}</p></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : !error && !isLoading ? (
                        <div className="likes-empty-card">
                            <h3>Новых лайков нет</h3>
                            <p>Когда кто-то поставит лайк твоей анкете, он появится здесь.</p>
                        </div>
                    ) : null}
                </div>
            </div>
        </div>
    );
};

export default LikesPage;
