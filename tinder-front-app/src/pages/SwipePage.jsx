import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./css/SwipePage.css";
import SwipeHeader from "../widgets/layout/SwipeHeader.jsx";
import { authStorage } from "../shared/lib/authStorage";
import { INTEREST_OPTIONS } from "../shared/constants/interests";
import { resolveMediaUrl } from "../shared/lib/mediaUrl";
import { getRecommendations } from "../shared/api/recommendationApi";
import { sendSwipe } from "../shared/api/swipeApi";
import { getChats, getChatMessages, sendChatMessage } from "../shared/api/chatApi";
import { getNotifications } from "../shared/api/notificationApi";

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
        compatibilityScore: profile.compatibilityScore ?? null,
        recommendationReason: profile.recommendationReason || "",
    };
}

function normalizeChat(chat) {
    const opponent = chat.opponent || {};
    const name = opponent.name || opponent.firstName || `Пользователь ${chat.opponentUserId || ""}`;
    return {
        id: chat.id || chat.chatId,
        chatId: chat.chatId || chat.id,
        name,
        avatar: resolveMediaUrl(opponent.photo || opponent.mainPhotoUrl),
        lastMessage: chat.lastMessage || "Чат создан. Напишите первое сообщение.",
        isSystem: false,
    };
}

function normalizeMessage(message) {
    return {
        id: message.id,
        sender: message.sender || "other",
        text: message.text || "",
        time: message.time || "",
    };
}

function buildSystemChat(notifications) {
    const messages = notifications.length > 0
        ? notifications.map((notification) => ({
            id: notification.id || `${notification.type}-${notification.title}`,
            sender: "system",
            text: `${notification.title || "Оповещение"}. ${notification.message || ""}`,
            time: notification.createdAt ? new Date(notification.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "",
        }))
        : [
            { id: "welcome-1", sender: "system", text: "Здравствуйте! Мы рады вас видеть.", time: "" },
            { id: "welcome-2", sender: "system", text: "Заполните профиль, просматривайте анкеты и начинайте общение после совпадений.", time: "" },
        ];

    return {
        id: "notifications",
        name: "Оповещения",
        avatar: "/assets/images/avatar-notifications.png",
        isSystem: true,
        lastMessage: messages[0]?.text || "Системные уведомления",
        messages,
    };
}

const SwipePage = () => {
    const navigate = useNavigate();
    const currentUserId = authStorage.getUserId();

    const [profiles, setProfiles] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [chats, setChats] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [selectedChatId, setSelectedChatId] = useState(null);
    const [messages, setMessages] = useState([]);
    const [messageText, setMessageText] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [isChatLoading, setIsChatLoading] = useState(false);
    const [error, setError] = useState("");
    const [actionMessage, setActionMessage] = useState("");

    const systemChat = useMemo(() => buildSystemChat(notifications), [notifications]);
    const allChats = useMemo(() => [systemChat, ...chats], [systemChat, chats]);
    const selectedChat = allChats.find((chat) => chat.id === selectedChatId || chat.chatId === selectedChatId) || null;
    const profile = profiles[currentIndex] || null;

    const visibleInterests = useMemo(() => {
        if (!profile) return [];
        return profile.interests
            .slice(0, 5)
            .map((interestId) => INTEREST_OPTIONS.find((item) => item.id === interestId || item.label === interestId))
            .filter(Boolean);
    }, [profile]);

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
            const data = await getRecommendations(30);
            setProfiles(Array.isArray(data) ? data.map(normalizeCard) : []);
            setCurrentIndex(0);
        } catch (loadError) {
            console.error("Load recommendations error:", loadError);
            setError(loadError.message || "Не удалось загрузить рекомендательную колоду");
        } finally {
            setIsLoading(false);
        }
    }

    async function loadChats() {
        try {
            const data = await getChats();
            setChats(Array.isArray(data) ? data.map(normalizeChat) : []);
        } catch (chatError) {
            console.error("Load chats error:", chatError);
        }
    }

    async function loadNotifications() {
        try {
            const data = await getNotifications();
            setNotifications(Array.isArray(data) ? data : []);
        } catch (notificationError) {
            console.error("Load notifications error:", notificationError);
        }
    }

    useEffect(() => {
        loadProfiles();
        loadChats();
        loadNotifications();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [currentUserId]);

    useEffect(() => {
        if (!selectedChat || selectedChat.isSystem) {
            setMessages(selectedChat?.messages || []);
            return;
        }

        async function loadMessages() {
            try {
                setIsChatLoading(true);
                const data = await getChatMessages(selectedChat.chatId);
                setMessages(Array.isArray(data) ? data.map(normalizeMessage) : []);
            } catch (messageError) {
                console.error("Load messages error:", messageError);
                setMessages([]);
            } finally {
                setIsChatLoading(false);
            }
        }

        loadMessages();
    }, [selectedChat]);

    function removeCurrentProfile() {
        if (!profile) return;
        const updated = profiles.filter((item) => item.id !== profile.id);
        setProfiles(updated);
        setCurrentIndex((prev) => (prev >= updated.length ? 0 : prev));
    }

    async function handleSwipe(type) {
        if (!profile) return;
        try {
            setActionMessage("");
            const response = await sendSwipe(profile.userId, type);
            removeCurrentProfile();

            if (response?.matched) {
                setActionMessage("Есть взаимное совпадение! Чат создан.");
                await loadChats();
                await loadNotifications();
                if (response.chatId) setSelectedChatId(response.chatId);
            }
        } catch (swipeError) {
            console.error("Swipe error:", swipeError);
            setActionMessage(swipeError.message || "Не удалось отправить действие");
        }
    }

    function handleOpenChat(chatId) {
        setSelectedChatId(chatId);
        setMessageText("");
    }

    async function handleSendMessage() {
        if (!selectedChat || selectedChat.isSystem || !messageText.trim()) return;
        try {
            const savedMessage = await sendChatMessage(selectedChat.chatId, messageText.trim());
            setMessages((prev) => [...prev, normalizeMessage(savedMessage)]);
            setMessageText("");
            await loadChats();
        } catch (sendError) {
            console.error("Send message error:", sendError);
            setActionMessage(sendError.message || "Не удалось отправить сообщение");
        }
    }

    function handleInfo() {
        if (profile?.userId) navigate(`/profile/${profile.userId}`);
    }

    return (
        <div className="swipe-page">
            <SwipeHeader />

            <div className="swipe-container">
                <div className="chats-panel">
                    <div className="chats-panel__text"><h3>Чаты</h3></div>

                    <div className="chats-panel__filter">
                        <div className="chats-panel__filter__title"><h4>Все</h4></div>
                        <div className="chats-panel__filter__icon">
                            <img src="/assets/images/icon-filter.png" alt="Фильтры" className="chats-panel__filter__icon__img" />
                        </div>
                    </div>

                    <div className="chat-list">
                        {allChats.map((chat) => (
                            <button
                                type="button"
                                className={`chat-item ${selectedChatId === chat.id || selectedChatId === chat.chatId ? "chat-item--active" : ""}`}
                                key={chat.id}
                                onClick={() => handleOpenChat(chat.id)}
                            >
                                <div className="chat-item__avatar"><img src={chat.avatar} alt={chat.name} /></div>
                                <div className="chat-item__content">
                                    <span className="chat-item__name">
                                        {chat.name}
                                        {chat.isSystem && <span className="chat-item__status-dot" />}
                                    </span>
                                    <span className="chat-item__preview">{chat.lastMessage}</span>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

                {!selectedChat ? (
                    <div className="profile-card-container">
                        {isLoading && <div className="profile-card profile-card--empty">Загрузка рекомендательной колоды...</div>}

                        {!isLoading && error && (
                            <div className="profile-card profile-card--empty">
                                <p>{error}</p>
                                <button type="button" className="chat-window__send-btn" onClick={loadProfiles}>Повторить</button>
                            </div>
                        )}

                        {!isLoading && !error && !profile && (
                            <div className="profile-card profile-card--empty">
                                Рекомендательная колода пуста. Создайте ещё пользователей или проверьте параметры пола/поиска.
                            </div>
                        )}

                        {!isLoading && !error && profile && (
                            <div className="profile-card">
                                <div className="profile-card__left">
                                    <img src={profile.photo} alt={profile.name} className="profile-card__image" />

                                    <div className="profile-card__actions">
                                        <button type="button" className="profile-card__action profile-card__action--dislike" aria-label="Пропустить" onClick={() => handleSwipe("PASS")}>
                                            <img src="/assets/images/dislike.png" alt="Пропустить" className="profile-card__action-icon" />
                                        </button>

                                        <button type="button" className="profile-card__action profile-card__action--info" aria-label="Подробнее" onClick={handleInfo}>
                                            <img src="/assets/images/info.png" alt="Подробнее" className="profile-card__action-icon" />
                                        </button>

                                        <button type="button" className="profile-card__action profile-card__action--like" aria-label="Лайк" onClick={() => handleSwipe("LIKE")}>
                                            <img src="/assets/images/like.png" alt="Лайк" className="profile-card__action-icon" />
                                        </button>
                                    </div>
                                </div>

                                <div className="profile-card__right">
                                    <div className="profile-card__header">
                                        <h2 className="profile-card__name">{profile.name}, {profile.age}</h2>
                                    </div>

                                    {profile.compatibilityScore !== null && (
                                        <div className="profile-card__about-interest">
                                            <h2 className="profile-card__about__title">Совместимость: {profile.compatibilityScore}</h2>
                                        </div>
                                    )}

                                    <div className="profile-card__about-interest"><h2 className="profile-card__about__title">Интересы</h2></div>

                                    <div className="profile-card__interests">
                                        <div className="profile-card__interests-row">
                                            {firstRow.map((interest) => (
                                                <div className="profile-card__tag" key={interest.id}>
                                                    <span className="profile-card__tag-icon">{interest.icon}</span>
                                                    <span className="profile-card__tag-text">{interest.label}</span>
                                                </div>
                                            ))}
                                        </div>

                                        {secondRow.length > 0 && (
                                            <div className="profile-card__interests-row profile-card__interests-row--second">
                                                {secondRow.map((interest) => (
                                                    <div className="profile-card__tag" key={interest.id}>
                                                        <span className="profile-card__tag-icon">{interest.icon}</span>
                                                        <span className="profile-card__tag-text">{interest.label}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    <div className="profile-card__location">
                                        <img src="/assets/images/location-icon.png" alt="Локация" className="profile-card__location-icon" />
                                        <span className="profile-card__location-text">{profile.country}</span>
                                    </div>

                                    <div className="profile-card__about">
                                        <h5 className="profile-card__about-title">О себе</h5>
                                        <div className="profile-card__about-text-container"><p className="profile-card__about-text">{profile.about}</p></div>
                                    </div>

                                    {profile.recommendationReason && <p className="profile-card__about-text">{profile.recommendationReason}</p>}
                                    {actionMessage && <p className="profile-card__about-text">{actionMessage}</p>}
                                </div>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="chat-window">
                        <div className="chat-window__header">
                            <button type="button" className="chat-window__back" onClick={() => setSelectedChatId(null)}>←</button>
                            <div className="chat-window__avatar"><img src={selectedChat.avatar} alt={selectedChat.name} /></div>
                            <div className="chat-window__title-wrap">
                                <h3 className="chat-window__title">{selectedChat.name}</h3>
                                <span className="chat-window__subtitle">{selectedChat.isSystem ? "Системные уведомления" : "Чат после взаимного совпадения"}</span>
                            </div>
                        </div>

                        <div className="chat-window__messages">
                            {isChatLoading ? (
                                <div className="chat-window__system-note">Загрузка сообщений...</div>
                            ) : messages.length > 0 ? messages.map((message) => (
                                <div key={message.id} className={`chat-window__message ${message.sender === "me" ? "chat-window__message--me" : "chat-window__message--them"}`}>
                                    <div className="chat-window__bubble">
                                        <p className="chat-window__message-text">{message.text}</p>
                                        <span className="chat-window__message-time">{message.time}</span>
                                    </div>
                                </div>
                            )) : (
                                <div className="chat-window__system-note">Сообщений пока нет. Напишите первым.</div>
                            )}
                        </div>

                        {selectedChat.isSystem ? (
                            <div className="chat-window__system-note">Контакт «Оповещения» носит информационный характер. Отправка сообщений недоступна.</div>
                        ) : (
                            <div className="chat-window__input-row">
                                <textarea className="chat-window__input" placeholder="Напишите сообщение..." value={messageText} onChange={(e) => setMessageText(e.target.value)} />
                                <button type="button" className="chat-window__send-btn" onClick={handleSendMessage} disabled={!messageText.trim()}>Отправить</button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default SwipePage;
