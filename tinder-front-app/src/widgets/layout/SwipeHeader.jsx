import { Link, useLocation } from "react-router-dom";
import React from "react";
import { authStorage } from "../../shared/lib/authStorage";
import "./SwipeStyle.css";

function SwipeHeader() {
    const location = useLocation();

    const currentUserId = authStorage.getUserId();

    const isSwipePage = location.pathname === "/swipe";
    const isProfilePage = location.pathname.startsWith("/profile");
    const isLikesPage = location.pathname === "/likes";

    const profileLink = currentUserId ? `/profile/${currentUserId}` : "/profile";

    return (
        <header className="swipe-header">
            <div className="swipe-header__nav">
                <Link to={'/'}>
                    <div className="swipe-header__logo">
                        <img
                            src="/assets/images/Logo.png"
                            alt="Логотип"
                            className="swipe-header__logo-img"
                        />
                    </div>
                </Link>

                <Link
                    to="/swipe"
                    className={`swipe-header__item ${isSwipePage ? "active" : ""}`}
                >
                    <img
                        src={isSwipePage ? "/assets/images/Ancets-icon-active.png" : "/assets/images/Ancets-icon-non-active.png"}
                        alt="Свайпы"
                    />
                </Link>

                <Link
                    to="/likes"
                    className={`swipe-header__item ${isLikesPage ? "active" : ""}`}
                >
                    <img
                        src={isLikesPage ? "/assets/images/Love-match-icon-active.png" : "/assets/images/Love-match-icon-non-active.png"}
                        alt="Кто вас лайкнул"
                    />
                </Link>

                <Link
                    to={profileLink}
                    className={`swipe-header__item ${isProfilePage ? "active" : ""}`}
                >
                    <img
                        src={isProfilePage ? "/assets/images/Profile-icon-active.png" : "/assets/images/Profile-icon-non-active.png"}
                        alt="Профиль"
                    />
                </Link>
            </div>
        </header>
    );
}

export default SwipeHeader;