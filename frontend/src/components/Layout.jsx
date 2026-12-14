import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import BackgroundGears from "./BackgroundGears.jsx";
import styles from "./Layout.module.css";

const THEME_KEY = "motovault_theme";

// What the user chose last time: "light", "dark" or "system" (follow the computer)
function savedChoice() {
  try {
    const value = localStorage.getItem(THEME_KEY);
    return value === "light" || value === "dark" ? value : "system";
  } catch {
    return "system";
  }
}

function systemTheme() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

// NavLink marks the current page by itself
function navClass({ isActive }) {
  return isActive ? `${styles.link} ${styles.active}` : styles.link;
}

export default function Layout() {
  const [choice, setChoice] = useState(savedChoice);
  const [systemNow, setSystemNow] = useState(systemTheme);
  const theme = choice === "system" ? systemNow : choice;
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const headerGearsRef = useRef(null);

  // The page always knows the theme, before it is drawn on the screen
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  // The choice stays after a refresh
  useEffect(() => {
    try {
      localStorage.setItem(THEME_KEY, choice);
    } catch {
      // the browser does not allow saving: the choice lasts until the page is closed
    }
  }, [choice]);

  // When the theme of the computer changes, the site follows it (only on "system")
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e) => setSystemNow(e.matches ? "dark" : "light");
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  function handleLogout() {
    logout();
    navigate("/login");
  }

  function handleTheme() {
    setChoice(theme === "dark" ? "light" : "dark");
  }

  return (
    <div className={styles.app}>
      <BackgroundGears red={location.pathname === "/login"} stripRef={headerGearsRef} />

      <header className={styles.header}>
        {/* the gears behind the header bar (drawn by BackgroundGears) */}
        <canvas ref={headerGearsRef} className={styles.headerGears} aria-hidden="true" />
        <div className={styles.inner}>
          <div className={styles.brand}>
            <img
              src={theme === "dark" ? "/logo-transparent-cream.png" : "/logo-light-removebg-preview.png"}
              alt="MotoVault Logo"
              className={styles.logoImg}
            />
            <span className={styles.logoText}>MotoVault</span>
          </div>
          <div className={styles.right}>
            <nav className={styles.nav} data-testid="nav">
              {user && (
                <NavLink to="/" end className={navClass}>
                  Inventory
                </NavLink>
              )}
              <NavLink to="/about" className={navClass}>
                About
              </NavLink>
              {user ? (
                <>
                  <span className={styles.user}>{user.nume}</span>
                  <button className={styles.logout} onClick={handleLogout} data-testid="logout">
                    Log out
                  </button>
                </>
              ) : (
                <>
                  <NavLink to="/login" className={navClass}>
                    Log in
                  </NavLink>
                  <NavLink to="/register" className={navClass}>
                    Sign up
                  </NavLink>
                </>
              )}
            </nav>
            <div className={styles.themeControls}>
              {/* Switch: in dark mode the sun is on the left, in light mode the moon is on the right */}
              <button
                type="button"
                className={styles.themeSwitch}
                role="switch"
                aria-checked={theme === "light"}
                aria-label="Light or dark mode"
                onClick={handleTheme}
              >
                <span className={`${styles.switchText} ${styles.textLight}`}>Light Mode</span>
                <span className={`${styles.switchText} ${styles.textDark}`}>Dark Mode</span>
                <span className={styles.knob}>
                  <svg className={styles.knobIcon} width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
                    <defs>
                      <mask id="mvMoonMask">
                        <rect width="24" height="24" fill="white" />
                        <circle className={styles.bite} cx="16.5" cy="7.5" r="7" fill="black" />
                      </mask>
                    </defs>
                    <circle className={styles.core} cx="12" cy="12" r="8.5" fill="currentColor" mask="url(#mvMoonMask)" />
                    <path
                      className={styles.rays}
                      d="M12 1.8v2.4M12 19.8v2.4M1.8 12h2.4M19.8 12h2.4M4.8 4.8l1.7 1.7M17.5 17.5l1.7 1.7M4.8 19.2l1.7-1.7M17.5 6.5l1.7-1.7"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </button>

              {/* Monitor: the site follows the theme of the computer */}
              <button
                type="button"
                className={styles.systemButton}
                aria-label="Use the theme of my computer"
                aria-pressed={choice === "system"}
                onClick={() => setChoice("system")}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="2.5" y="3.5" width="19" height="13" rx="1.5" />
                  <path d="M10 16.5v3.5M14 16.5v3.5M7.5 20.5h9" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className={styles.main}>
        <Outlet />
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <p>© 2026 MotoVault · Motorcycle Inventory Management</p>
          <p className={styles.footerGame}>
            Ready for a mini-game? <Link to="/game">Click here to play</Link>
          </p>
        </div>
      </footer>
    </div>
  );
}