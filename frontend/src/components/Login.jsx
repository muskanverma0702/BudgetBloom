import { useState } from "react";
import { API_BASE_URL } from "../config";
import "./Login.css";

function Login({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("error");
  const [loading, setLoading] = useState(false);

  function switchMode(nextMode) {
    setMode(nextMode);
    setMessage("");
    setPassword("");
    setConfirmPassword("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");

    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (mode === "signup") {
      if (!trimmedName || !trimmedEmail || !password || !confirmPassword) {
        setMessageType("error");
        setMessage("Please fill in all fields.");
        return;
      }

      if (password.length < 6) {
        setMessageType("error");
        setMessage("Password must contain at least 6 characters.");
        return;
      }

      if (password !== confirmPassword) {
        setMessageType("error");
        setMessage("Passwords do not match.");
        return;
      }
    } else if (!trimmedEmail || !password) {
      setMessageType("error");
      setMessage("Please enter your email and password.");
      return;
    }

    setLoading(true);

    try {
      const endpoint = mode === "signup" ? "signup" : "login";
      const payload =
        mode === "signup"
          ? { name: trimmedName, email: trimmedEmail, password }
          : { email: trimmedEmail, password };

      const response = await fetch(`${API_BASE_URL}/api/auth/${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            (mode === "signup" ? "Unable to create your account." : "Invalid email or password.")
        );
      }

      if (mode === "signup") {
        setMessageType("success");
        setMessage("Your account has been created. Please log in.");
        setMode("login");
        setName("");
        setPassword("");
        setConfirmPassword("");
        return;
      }

      if (!data.token) {
        throw new Error("Login failed. Authentication token not received.");
      }

      localStorage.setItem("token", data.token);
      onLogin();
    } catch (error) {
      setMessageType("error");
      setMessage(
        error.message === "Failed to fetch"
          ? "Unable to connect to the server. Please try again."
          : error.message
      );
    } finally {
      setLoading(false);
    }
  }

  const isSignup = mode === "signup";

  return (
    <section className="login-section">
      <div className="login-card">
        <p className="eyebrow">{isSignup ? "GET STARTED" : "WELCOME BACK"}</p>
        <h2>{isSignup ? "Create your BudgetBloom account" : "Login to BudgetBloom"}</h2>
        <p className="login-text">
          {isSignup
            ? "Create an account to manage your income, expenses, and budgets."
            : "Manage your income, expenses, and budget in one place."}
        </p>

        <form className="login-form" onSubmit={handleSubmit}>
          {isSignup && (
            <>
              <label htmlFor="signup-name">Full name</label>
              <input
                id="signup-name"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Enter your name"
                autoComplete="name"
                required
              />
            </>
          )}

          <label htmlFor="auth-email">Email</label>
          <input
            id="auth-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Enter your email"
            autoComplete="email"
            required
          />

          <label htmlFor="auth-password">Password</label>
          <input
            id="auth-password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder={isSignup ? "Create a password (at least 6 characters)" : "Enter your password"}
            autoComplete={isSignup ? "new-password" : "current-password"}
            required
          />

          {isSignup && (
            <>
              <label htmlFor="confirm-password">Confirm password</label>
              <input
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Re-enter your password"
                autoComplete="new-password"
                required
              />
            </>
          )}

          <button type="submit" disabled={loading}>
            {loading
              ? isSignup ? "Creating account..." : "Logging in..."
              : isSignup ? "Create Account" : "Login"}
          </button>
        </form>

        {message && (
          <p className={`auth-message ${messageType}`} role="alert">
            {message}
          </p>
        )}

        <p className="auth-switch">
          {isSignup ? "Already have an account?" : "New to BudgetBloom?"}{" "}
          <button
            type="button"
            className="auth-link"
            onClick={() => switchMode(isSignup ? "login" : "signup")}
            disabled={loading}
          >
            {isSignup ? "Login" : "Create an account"}
          </button>
        </p>
      </div>
    </section>
  );
}

export default Login;
