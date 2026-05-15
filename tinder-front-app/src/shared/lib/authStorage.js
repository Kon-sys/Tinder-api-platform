const ACCESS_TOKEN_KEY = "accessToken";
const REFRESH_TOKEN_KEY = "refreshToken";
const USER_ID_KEY = "userId";
const LOGIN_KEY = "login";
const ROLE_KEY = "role";
const PROFILE_CREATED_KEY = "profileCreated";

function isBrokenValue(value) {
    return (
        value === null ||
        value === undefined ||
        value === "" ||
        value === "undefined" ||
        value === "null"
    );
}

function parseJwtPayload(token) {
    try {
        const payload = token.split(".")[1];

        if (!payload) {
            return null;
        }

        const normalizedPayload = payload.replace(/-/g, "+").replace(/_/g, "/");
        const decodedPayload = atob(normalizedPayload);

        return JSON.parse(decodedPayload);
    } catch {
        return null;
    }
}

function isTokenExpired(token) {
    const payload = parseJwtPayload(token);

    if (!payload || !payload.exp) {
        return true;
    }

    const currentTimeInSeconds = Math.floor(Date.now() / 1000);

    return payload.exp <= currentTimeInSeconds;
}

function resolveRole(data) {
    const directRole =
        data?.role ||
        data?.userRole ||
        data?.authority ||
        data?.authorities?.[0] ||
        data?.roles?.[0];

    if (!isBrokenValue(directRole)) {
        return directRole;
    }

    const token = data?.accessToken;

    if (!isBrokenValue(token)) {
        const payload = parseJwtPayload(token);

        const tokenRole =
            payload?.role ||
            payload?.userRole ||
            payload?.authority ||
            payload?.authorities?.[0] ||
            payload?.roles?.[0];

        if (!isBrokenValue(tokenRole)) {
            return tokenRole;
        }
    }

    return "ROLE_USER";
}

function resolveUserId(data) {
    if (!isBrokenValue(data?.userId)) {
        return data.userId;
    }

    const token = data?.accessToken;

    if (!isBrokenValue(token)) {
        const payload = parseJwtPayload(token);

        if (!isBrokenValue(payload?.userId)) {
            return payload.userId;
        }

        if (!isBrokenValue(payload?.id)) {
            return payload.id;
        }
    }

    return null;
}

function notifyAuthChanged() {
    window.dispatchEvent(new Event("auth-changed"));
}

export const authStorage = {
    getAccessToken() {
        const token = localStorage.getItem(ACCESS_TOKEN_KEY);

        if (isBrokenValue(token)) {
            return null;
        }

        return token;
    },

    getRefreshToken() {
        const token = localStorage.getItem(REFRESH_TOKEN_KEY);

        if (isBrokenValue(token)) {
            return null;
        }

        return token;
    },

    getUserId() {
        const userId = localStorage.getItem(USER_ID_KEY);

        if (isBrokenValue(userId)) {
            return null;
        }

        return userId;
    },

    getLogin() {
        const login = localStorage.getItem(LOGIN_KEY);

        if (isBrokenValue(login)) {
            return null;
        }

        return login;
    },

    getRole() {
        const role = localStorage.getItem(ROLE_KEY);

        if (isBrokenValue(role)) {
            return null;
        }

        return role;
    },

    isAdmin() {
        return this.getRole() === "ROLE_ADMIN";
    },

    isAuthenticated() {
        const token = this.getAccessToken();

        if (!token || isTokenExpired(token)) {
            this.clear();
            return false;
        }

        return true;
    },

    setAuth(data) {
        const accessToken = data?.accessToken;
        const refreshToken = data?.refreshToken;
        const userId = resolveUserId(data);
        const role = resolveRole(data);

        if (isBrokenValue(accessToken)) {
            this.clear();
            return;
        }

        localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);

        if (!isBrokenValue(refreshToken)) {
            localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
        } else {
            localStorage.removeItem(REFRESH_TOKEN_KEY);
        }

        if (!isBrokenValue(userId)) {
            localStorage.setItem(USER_ID_KEY, String(userId));
        } else {
            localStorage.removeItem(USER_ID_KEY);
        }

        localStorage.setItem(LOGIN_KEY, data?.login || data?.username || "");
        localStorage.setItem(ROLE_KEY, role);

        notifyAuthChanged();
    },

    clear() {
        [
            ACCESS_TOKEN_KEY,
            REFRESH_TOKEN_KEY,
            USER_ID_KEY,
            LOGIN_KEY,
            ROLE_KEY,
            PROFILE_CREATED_KEY,
            "profileDraft",
            "registrationStep",
        ].forEach((key) => {
            localStorage.removeItem(key);
        });

        notifyAuthChanged();
    },
};