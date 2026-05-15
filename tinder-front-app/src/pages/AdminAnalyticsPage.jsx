import { useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import {
    getAdminActivity,
    getAdminStatistics,
    getAdminUsers,
    updateAdminUserRole,
    updateAdminUserStatus,
} from "../shared/api/adminApi";
import { authStorage } from "../shared/lib/authStorage";
import "./css/AdminAnalyticsPage.css";

function toNumber(value) {
    const number = Number(value);
    return Number.isFinite(number) ? number : 0;
}

function pick(data, keys) {
    for (const key of keys) {
        if (data?.[key] !== undefined && data?.[key] !== null) {
            return data[key];
        }
    }

    return 0;
}

function percent(part, total) {
    const normalizedPart = toNumber(part);
    const normalizedTotal = toNumber(total);

    if (normalizedTotal === 0) {
        return 0;
    }

    return Math.round((normalizedPart / normalizedTotal) * 100);
}

function AdminAnalyticsPage() {
    const [statistics, setStatistics] = useState({});
    const [activity, setActivity] = useState({});
    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [roleFilter, setRoleFilter] = useState("ALL");
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    const isAdmin = authStorage.getRole() === "ROLE_ADMIN";

    async function loadDashboard() {
        try {
            setIsLoading(true);
            setError("");

            const [statisticsData, activityData, usersData] = await Promise.all([
                getAdminStatistics(),
                getAdminActivity().catch(() => ({})),
                getAdminUsers(),
            ]);

            setStatistics(statisticsData || {});
            setActivity(activityData || {});
            setUsers(Array.isArray(usersData) ? usersData : []);
        } catch (err) {
            console.error("Admin dashboard load error:", err);
            setError(err.message || "Не удалось загрузить админ-панель");
        } finally {
            setIsLoading(false);
        }
    }

    useEffect(() => {
        if (isAdmin) {
            loadDashboard();
        }
    }, [isAdmin]);

    const totals = useMemo(() => {
        const usersCount = toNumber(pick(statistics, ["users", "usersCount", "totalUsers"]));
        const profilesCount = toNumber(pick(statistics, ["profiles", "profilesCount", "totalProfiles"]));
        const likesCount = toNumber(pick(statistics, ["likes", "likesCount", "totalLikes"]));
        const passesCount = toNumber(pick(statistics, ["passes", "passesCount", "totalPasses"]));
        const matchesCount = toNumber(pick(statistics, ["matches", "matchesCount", "totalMatches"]));
        const chatsCount = toNumber(pick(statistics, ["chats", "chatsCount", "totalChats"]));
        const messagesCount = toNumber(pick(statistics, ["messages", "messagesCount", "totalMessages"]));
        const notificationsCount = toNumber(pick(statistics, ["notifications", "notificationsCount", "totalNotifications"]));

        return {
            usersCount,
            profilesCount,
            likesCount,
            passesCount,
            matchesCount,
            chatsCount,
            messagesCount,
            notificationsCount,
            profileRate: percent(profilesCount, usersCount),
            matchRate: percent(matchesCount, likesCount),
            chatRate: percent(chatsCount, matchesCount),
            messagesPerChat: chatsCount === 0 ? 0 : Math.round(messagesCount / chatsCount),
        };
    }, [statistics]);

    const cards = [
        {
            title: "Пользователи",
            value: totals.usersCount,
            description: "Всего аккаунтов",
        },
        {
            title: "Анкеты",
            value: totals.profilesCount,
            description: `${totals.profileRate}% пользователей заполнили профиль`,
        },
        {
            title: "Лайки",
            value: totals.likesCount,
            description: "Положительные свайпы",
        },
        {
            title: "Пропуски",
            value: totals.passesCount,
            description: "Дизлайки / pass",
        },
        {
            title: "Совпадения",
            value: totals.matchesCount,
            description: `${totals.matchRate}% конверсия лайков в матч`,
        },
        {
            title: "Чаты",
            value: totals.chatsCount,
            description: `${totals.chatRate}% матчей перешли в чат`,
        },
        {
            title: "Сообщения",
            value: totals.messagesCount,
            description: `${totals.messagesPerChat} сообщений на чат`,
        },
        {
            title: "Уведомления",
            value: totals.notificationsCount,
            description: "Системные события",
        },
    ];

    const bars = [
        { label: "Анкеты", value: totals.profilesCount },
        { label: "Лайки", value: totals.likesCount },
        { label: "Пропуски", value: totals.passesCount },
        { label: "Матчи", value: totals.matchesCount },
        { label: "Чаты", value: totals.chatsCount },
        { label: "Сообщения", value: totals.messagesCount },
    ];

    const maxBarValue = Math.max(...bars.map((item) => item.value), 1);

    const roleStats = useMemo(() => {
        const admins = users.filter((user) => user.role === "ROLE_ADMIN").length;
        const regularUsers = users.filter((user) => user.role === "ROLE_USER").length;

        return { admins, regularUsers };
    }, [users]);

    const statusStats = useMemo(() => {
        const active = users.filter((user) => user.status === "ACTIVE").length;
        const blocked = users.filter((user) => user.status === "BLOCKED").length;
        const deleted = users.filter((user) => user.status === "DELETED").length;

        return { active, blocked, deleted };
    }, [users]);

    const filteredUsers = useMemo(() => {
        const normalizedSearch = search.trim().toLowerCase();

        return users.filter((user) => {
            const matchesSearch =
                !normalizedSearch ||
                user.login?.toLowerCase().includes(normalizedSearch) ||
                user.email?.toLowerCase().includes(normalizedSearch);

            const matchesStatus = statusFilter === "ALL" || user.status === statusFilter;
            const matchesRole = roleFilter === "ALL" || user.role === roleFilter;

            return matchesSearch && matchesStatus && matchesRole;
        });
    }, [users, search, statusFilter, roleFilter]);

    async function handleChangeStatus(user, status) {
        try {
            const updatedUser = await updateAdminUserStatus(user.id, status);

            setUsers((prev) =>
                prev.map((item) => item.id === user.id ? updatedUser : item)
            );
        } catch (err) {
            alert(err.message || "Не удалось изменить статус пользователя");
        }
    }

    async function handleChangeRole(user, role) {
        try {
            const updatedUser = await updateAdminUserRole(user.id, role);

            setUsers((prev) =>
                prev.map((item) => item.id === user.id ? updatedUser : item)
            );
        } catch (err) {
            alert(err.message || "Не удалось изменить роль пользователя");
        }
    }

    if (!authStorage.isAuthenticated()) {
        return <Navigate to="/" replace />;
    }

    if (!isAdmin) {
        return <Navigate to="/swipe" replace />;
    }

    return (
        <main className="admin-page">
            <section className="admin-panel">
                <div className="admin-panel__header">
                    <div>
                        <p className="admin-panel__eyebrow">Панель администратора</p>
                        <h1 className="admin-panel__title">Аналитика и управление</h1>
                        <p className="admin-panel__subtitle">
                            Сводка активности сервиса, срезы по ролям и статусам, управление пользователями.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="admin-panel__refresh"
                        onClick={loadDashboard}
                        disabled={isLoading}
                    >
                        Обновить
                    </button>
                </div>

                {isLoading && (
                    <div className="admin-panel__state">Загрузка данных...</div>
                )}

                {!isLoading && error && (
                    <div className="admin-panel__error">{error}</div>
                )}

                {!isLoading && !error && (
                    <>
                        <div className="admin-panel__cards">
                            {cards.map((card) => (
                                <article className="admin-card" key={card.title}>
                                    <p className="admin-card__title">{card.title}</p>
                                    <strong className="admin-card__value">{card.value}</strong>
                                    <span className="admin-card__description">{card.description}</span>
                                </article>
                            ))}
                        </div>

                        <div className="admin-panel__charts">
                            <section className="admin-chart">
                                <div className="admin-chart__header">
                                    <h2>Активность по сущностям</h2>
                                    <span>{activity.periodStart || "30 дней"} — {activity.periodEnd || "сегодня"}</span>
                                </div>

                                <div className="admin-chart__bars">
                                    {bars.map((item) => (
                                        <div className="admin-bar" key={item.label}>
                                            <div className="admin-bar__top">
                                                <span>{item.label}</span>
                                                <strong>{item.value}</strong>
                                            </div>
                                            <div className="admin-bar__track">
                                                <div
                                                    className="admin-bar__fill"
                                                    style={{ width: `${Math.max((item.value / maxBarValue) * 100, item.value > 0 ? 6 : 0)}%` }}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>

                            <section className="admin-chart admin-chart--compact">
                                <h2>Срезы</h2>

                                <div className="admin-donut-grid">
                                    <div className="admin-donut-card">
                                        <div
                                            className="admin-donut"
                                            style={{ "--value": `${totals.profileRate}%` }}
                                        >
                                            <span>{totals.profileRate}%</span>
                                        </div>
                                        <p>Заполнение анкет</p>
                                    </div>

                                    <div className="admin-donut-card">
                                        <div
                                            className="admin-donut"
                                            style={{ "--value": `${totals.matchRate}%` }}
                                        >
                                            <span>{totals.matchRate}%</span>
                                        </div>
                                        <p>Лайки → матчи</p>
                                    </div>
                                </div>

                                <div className="admin-mini-stats">
                                    <div>
                                        <span>Администраторы</span>
                                        <strong>{roleStats.admins}</strong>
                                    </div>
                                    <div>
                                        <span>Пользователи</span>
                                        <strong>{roleStats.regularUsers}</strong>
                                    </div>
                                    <div>
                                        <span>Активные</span>
                                        <strong>{statusStats.active}</strong>
                                    </div>
                                    <div>
                                        <span>Заблокированные</span>
                                        <strong>{statusStats.blocked}</strong>
                                    </div>
                                </div>
                            </section>
                        </div>

                        <section className="admin-users">
                            <div className="admin-users__header">
                                <div>
                                    <h2>Пользователи</h2>
                                    <p>Выдача прав администратора и управление статусом аккаунтов.</p>
                                </div>
                            </div>

                            <div className="admin-users__filters">
                                <input
                                    type="text"
                                    placeholder="Поиск по логину или email"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />

                                <select
                                    value={roleFilter}
                                    onChange={(e) => setRoleFilter(e.target.value)}
                                >
                                    <option value="ALL">Все роли</option>
                                    <option value="ROLE_USER">Пользователи</option>
                                    <option value="ROLE_ADMIN">Администраторы</option>
                                </select>

                                <select
                                    value={statusFilter}
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                >
                                    <option value="ALL">Все статусы</option>
                                    <option value="ACTIVE">Активные</option>
                                    <option value="BLOCKED">Заблокированные</option>
                                    <option value="DELETED">Удалённые</option>
                                </select>
                            </div>

                            <div className="admin-users__table-wrap">
                                <table className="admin-users__table">
                                    <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Логин</th>
                                        <th>Email</th>
                                        <th>Роль</th>
                                        <th>Статус</th>
                                        <th>Действия</th>
                                    </tr>
                                    </thead>

                                    <tbody>
                                    {filteredUsers.map((user) => (
                                        <tr key={user.id}>
                                            <td>{user.id}</td>
                                            <td>{user.login}</td>
                                            <td>{user.email}</td>
                                            <td>
                                                <span className={`admin-badge ${user.role === "ROLE_ADMIN" ? "admin-badge--admin" : ""}`}>
                                                    {user.role}
                                                </span>
                                            </td>
                                            <td>
                                                <span className={`admin-badge admin-badge--${String(user.status).toLowerCase()}`}>
                                                    {user.status}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="admin-users__actions">
                                                    {user.role === "ROLE_ADMIN" ? (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleChangeRole(user, "ROLE_USER")}
                                                        >
                                                            Снять админа
                                                        </button>
                                                    ) : (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleChangeRole(user, "ROLE_ADMIN")}
                                                        >
                                                            Сделать админом
                                                        </button>
                                                    )}

                                                    {user.status === "BLOCKED" ? (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleChangeStatus(user, "ACTIVE")}
                                                        >
                                                            Разблокировать
                                                        </button>
                                                    ) : (
                                                        <button
                                                            type="button"
                                                            className="admin-users__danger"
                                                            onClick={() => handleChangeStatus(user, "BLOCKED")}
                                                        >
                                                            Заблокировать
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}

                                    {filteredUsers.length === 0 && (
                                        <tr>
                                            <td colSpan="6" className="admin-users__empty">
                                                Пользователи не найдены
                                            </td>
                                        </tr>
                                    )}
                                    </tbody>
                                </table>
                            </div>
                        </section>
                    </>
                )}
            </section>
        </main>
    );
}

export default AdminAnalyticsPage;