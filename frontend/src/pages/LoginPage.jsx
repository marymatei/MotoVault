import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import styles from "./AuthForm.module.css";

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [parola, setParola] = useState("");
  const [eroare, setEroare] = useState("");
  const [trimite, setTrimite] = useState(false);

  // The page the user tried to open before being redirected here
  const destinatie = location.state?.from?.pathname || "/";

  if (user) return <Navigate to={destinatie} replace />;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email.trim() || !parola) {
      setEroare("Fill in the email and the password.");
      return;
    }
    setTrimite(true);
    try {
      await login(email, parola);
      navigate(destinatie, { replace: true });
    } catch (err) {
      setEroare(err.message);
    } finally {
      setTrimite(false);
    }
  }

  return (
    <section className={`panel ${styles.wrap}`}>
      <h2 className={styles.title}>Log in</h2>
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <label>
          Email
          <input type="email" value={email}
            onChange={(e) => setEmail(e.target.value)} autoComplete="email"
            data-testid="login-email" />
        </label>
        <label>
          Password
          <input type="password" value={parola}
            onChange={(e) => setParola(e.target.value)} autoComplete="current-password"
            data-testid="login-password" />
        </label>
        {eroare && <p className="error" data-testid="login-error">{eroare}</p>}
        <button type="submit" className="btn-primary" disabled={trimite} data-testid="login-submit">
          {trimite ? "Checking..." : "Log in"}
        </button>
      </form>
      <p className={styles.alt}>
        No account? <Link to="/register">Create one</Link>
      </p>
      <p className={styles.demo}>Demo account: ana@motovault.local / parola123</p>
    </section>
  );
}