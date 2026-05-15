import { useState } from "react";

export function useAuth() {
    const [isAuthenticated] = useState(() => {
        const token = localStorage.getItem("accessToken");
        return !!token;
    });

    return { isAuthenticated };
}