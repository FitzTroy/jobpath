import React, { useEffect, useState } from "react";
import { ArrowLeft, ClipboardCheck, Compass } from "lucide-react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { loginUser } from "../../../services/api/api";
import { useAuthStore } from "../../../store/auth/authStore";

export default function LoginPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const hydrated = useAuthStore((state) => state.hydrated);
  const setUser = useAuthStore((state) => state.setUser);
  const setHydrated = useAuthStore((state) => state.setHydrated);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const navigationState = location.state as {
      recoveredEmail?: string;
      recoveryMessage?: string;
    } | null;

    if (!navigationState) {
      return;
    }

    if (navigationState.recoveredEmail) {
      setEmail(navigationState.recoveredEmail);
    }

    if (navigationState.recoveryMessage) {
      setToastMessage(navigationState.recoveryMessage);
    }

    navigate(location.pathname, { replace: true, state: null });
  }, [location.pathname, location.state, navigate]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setEmailError("");
    setPasswordError("");

    try {
      setIsSubmitting(true);
      const response = await loginUser({ email, password });
      setUser(response.user);
      setHydrated(true);
      setToastMessage("Login successful");
      setEmail("");
      setPassword("");
      navigate("/");
    } catch (error) {
      const message =
        typeof error === "object" &&
        error !== null &&
        "response" in error &&
        typeof error.response === "object" &&
        error.response !== null &&
        "data" in error.response &&
        typeof error.response.data === "object" &&
        error.response.data !== null &&
        "message" in error.response.data &&
        typeof error.response.data.message === "string"
          ? error.response.data.message
          : "Failed to log in.";

      if (message.toLowerCase().includes("email")) {
        setEmailError(message);
      } else if (message.toLowerCase().includes("password")) {
        setPasswordError(message);
      } else {
        setPasswordError(message);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (!toastMessage) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setToastMessage(null);
    }, 2500);

    return () => window.clearTimeout(timeoutId);
  }, [toastMessage]);

  if (!hydrated) {
    return (
      <div className="py-8 text-center text-light-text/80">
        Checking session...
      </div>
    );
  }

  if (user) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="flex items-center justify-center py-6 md:py-12">
      {toastMessage ? (
        <div className="fixed left-1/2 top-6 z-[100] w-[min(92vw,32rem)] -translate-x-1/2 rounded-3xl border border-light-accent-blue/40 bg-gradient-to-r from-primary-blue via-accent-blue to-primary-blue p-[1px] shadow-[0_20px_60px_rgba(37,99,235,0.4)]">
          <div className="flex items-start gap-3 rounded-[calc(1.5rem-1px)] bg-navy-bg/90 px-5 py-4 text-light-text backdrop-blur-md">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-light-accent-blue/20 text-lg text-light-accent-blue">
              !
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold uppercase tracking-[0.2em] text-light-accent-blue">
                Notice
              </div>
              <div className="mt-1 text-base font-semibold leading-6 text-light-text">
                {toastMessage}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setToastMessage(null)}
              className="ml-auto rounded-full px-2 py-1 text-sm font-semibold text-light-text/70 transition hover:bg-card-bg/40 hover:text-light-text"
              aria-label="Dismiss notification"
            >
              X
            </button>
          </div>
        </div>
      ) : null}

      <div className="auth-shell grid w-full max-w-5xl md:grid-cols-[1.05fr_0.95fr]">
        <section className="border-b border-[#14275F] bg-gradient-to-br from-deep-bg via-navy-bg to-[#10245F] p-7 text-light-text sm:p-9 md:border-b-0 md:border-r md:p-11">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-light-accent-blue/20 bg-primary-blue/20 text-lg font-bold shadow-[0_10px_25px_rgba(1,12,52,0.28)]">
            JP
          </div>
          <h2 className="mt-7 text-4xl font-bold leading-tight">
            Welcome back to JOB-PATH
          </h2>
          <p className="mt-4 max-w-md leading-7 text-light-text/72">
            Sign in to continue exploring career maps, skill assessments, and
            personalized pathways in data and technology.
          </p>

          <div className="mt-9 space-y-5 border-t border-[#14275F] pt-6">
            <div className="flex gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-light-accent-blue/20 bg-light-accent-blue/10 text-light-accent-blue">
                <Compass className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="font-semibold text-light-text">
                  Discover your direction
                </p>
                <p className="mt-1 text-sm leading-6 text-light-text/62">
                  Review curated career tracks and compare roles with
                  confidence.
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-light-accent-blue/20 bg-light-accent-blue/10 text-light-accent-blue">
                <ClipboardCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="font-semibold text-light-text">
                  Continue your progress
                </p>
                <p className="mt-1 text-sm leading-6 text-light-text/62">
                  Check your current skills and spot the next steps for growth.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-[linear-gradient(180deg,#071854_0%,#010c34_100%)] p-7 sm:p-9 md:p-11">
          <div className="mx-auto max-w-md">
            <p className="auth-kicker">Login</p>
            <h1 className="auth-title">Sign in to your account</h1>
            <p className="auth-support">
              Use your email and password to access your JOB-PATH dashboard.
            </p>

            <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="email" className="auth-label">
                  Email address
                </label>
                <input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  required
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setEmailError("");
                  }}
                  className={`auth-input ${
                    emailError
                      ? "border-red-400 focus:ring-red-100"
                      : "border-light-text/20"
                  }`}
                />
                {emailError ? (
                  <p className="mt-2 text-sm text-red-300">{emailError}</p>
                ) : null}
              </div>

              <div>
                <label htmlFor="password" className="auth-label">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  required
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setPasswordError("");
                  }}
                  className={`auth-input ${
                    passwordError
                      ? "border-red-400 focus:ring-red-100"
                      : "border-light-text/20"
                  }`}
                />
                {passwordError ? (
                  <p className="mt-2 text-sm text-red-300">{passwordError}</p>
                ) : null}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="app-button-primary w-full"
              >
                {isSubmitting ? "Signing In..." : "Sign In"}
              </button>
            </form>

            <Link to="/create-account" className="auth-secondary-button mt-3">
              Create New Account
            </Link>

            <p className="mt-5 text-center text-sm text-light-text/55">
              Forgot your password?{" "}
              <Link to="/recover-password" className="auth-link">
                Recover password
              </Link>
            </p>

            <div className="mt-6 flex justify-center border-t border-[#14275F] pt-5">
              <Link to="/" className="back-button">
                <ArrowLeft aria-hidden="true" />
                Return to home
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
