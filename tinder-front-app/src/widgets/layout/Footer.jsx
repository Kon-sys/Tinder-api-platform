import "./style.css";

function Footer() {
    return (
        <footer className="footer">
            <div className="footer__content">
                <div className="footer__left">
                    <p className="footer__text">
                        Внимание всем одиноким людям — на самом деле вы не одиноки! Если ты хочешь
                        найти любовь, отношения или новых друзей, то тебе надо в Link. Ты точно
                        найдёшь тех, кто тебе близок. Посмотрим правде в глаза — сейчас все
                        знакомятся онлайн. Link — это популярное приложение, которым пользуются
                        тысячи парней и девушек для знакомства и общения рядом. К тому же в Link
                        рады всем.
                        <br />
                        В Link ты точно найдёшь то, что ищешь. Хочешь новых отношений? Пожалуйста.
                        Ищешь новых друзей? Без проблем. Ты учишься в универе и мечтаешь получить
                        максимум от студенческой жизни? Для этого есть Link U. Link — это не просто
                        сайт знакомств, а целая соцсеть, где самые разные люди со всего мира
                        встречаются, заводят новых друзей и находят свою любовь.
                    </p>

                    <div className="footer__socials">
                        <a href="https://t.me/ilikhtar05"
                           className="footer__social-link"
                           target="_blank" rel="noopener">
                            <img src="/assets/images/Telegram.svg" alt="Telegram" />
                        </a>
                        <a href="https://www.instagram.com/likhtar.i/"
                           className="footer__social-link"
                           target="_blank" rel="noopener">
                            <img src="/assets/images/Instagram.svg" alt="Instagram" />
                        </a>
                        <a href="https://github.com/Kon-sys"
                           className="footer__social-link"
                           target="_blank" rel="noopener">
                            <img src="/assets/images/GitHub.svg" alt="GitHub" />
                        </a>
                        <a href="https://www.tiktok.com/"
                           className="footer__social-link"
                           target="_blank" rel="noopener">
                            <img src="/assets/images/TikTok.svg" alt="TikTok" />
                        </a>
                        <a href="https://www.linkedin.com/in/ilya-likhtar-7b8a51386/"
                           className="footer__social-link"
                           target="_blank" rel="noopener">
                            <img src="/assets/images/LinkedIn.svg" alt="LinkedIn" />
                        </a>
                        <a href="https://x.com/?lang=ru"
                           className="footer__social-link"
                           target="_blank" rel="noopener">
                            <img src="/assets/images/X logo.svg" alt="X" />
                        </a>
                    </div>
                </div>

                <div className="footer__right">
                    <p className="footer__copyright">
                        © 2026 Link LLC. Все права защищены.
                    </p>
                </div>
            </div>
        </footer>
    );
}

export default Footer;