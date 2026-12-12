import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import styles from "./AuthForm.module.css";

const PAROLA_MIN = 8;

export default function RegisterPage() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [nume, setNume] = useState("");
  const [email, setEmail] = useState("");
  const [parola, setParola] = useState("");
  const [confirmare, setConfirmare] = useState("");
  const [eroare, setEroare] = useState("");
  const [trimite, setTrimite] = useState(false);

  if (user) return <Navigate to="/" replace />;

  function valideaza() {
    if (!nume.trim()) return "The name is required.";
    if (!email.includes("@")) return "Invalid email.";
    if (parola.length < PAROLA_MIN) {
      return `The password must have at least ${PAROLA_MIN} characters.`;
    }
    if (parola !== confirmare) return "The passwords do not match.";
    return "";
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const mesaj = valideaza();
    if (mesaj) {
      setEroare(mesaj);
      return;
    }
    setTrimite(true);
    try {
      await register(nume.trim(), email, parola);
      navigate("/", { replace: true });
    } catch (err) {
      setEroare(err.message);
    } finally {
      setTrimite(false);
    }
  }

  return (
    <section className={`panel ${styles.wrap}`}>
      <h2 className={styles.title}>New account</h2>
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <label>
          Name
          <input type="text" value={nume}
            onChange={(e) => setNume(e.target.value)} autoComplete="name" />
        </label>
        <label>
          Email
          <input type="email" value={email}
            onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </label>
        <label>
          Password
          <input type="password" value={parola}
            onChange={(e) => setParola(e.target.value)} autoComplete="new-password" />
        </label>
        <label>
          Confirm the password
          <input type="password" value={confirmare}
            onChange={(e) => setConfirmare(e.target.value)} autoComplete="new-password" />
        </label>
        {eroare && <p className="error">{eroare}</p>}
        <button type="submit" className="btn-primary" disabled={trimite}>
          {trimite ? "Creating..." : "Create account"}
        </button>
      </form>
      <p className={styles.alt}>
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </section>
  );
}