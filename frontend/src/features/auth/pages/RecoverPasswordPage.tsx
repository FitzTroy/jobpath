import React, { useEffect, useState } from "react";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import {
  checkPasswordStrength,
  resetRecoveredPassword,
  startPasswordRecovery,
  type PasswordStrengthResult,
  verifyPasswordRecovery,
} from "../../../services/api/api";
import { useAuthStore } from "../../../store/auth/authStore";

export default function RecoverPasswordPage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const hydrated = useAuthStore((state) => state.hydrated);
  const [email, setEmail] = useState("");
  const [securityAnswer, setSecurityAnswer] = useState("");
  const [securityQuestionLabel, setSecurityQuestionLabel] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [emailError, setEmailError] = useState("");
  const [securityAnswerError, setSecurityAnswerError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordStrength, setPasswordStrength] =
    useState<PasswordStrengthResult | null>(null);
  const [passwordStrengthError, setPasswordStrengthError] = useState("");
  const [isCheckingPassword, setIsCheckingPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [step, setStep] = useState<"email" | "security-answer" | "password">(
    "email",
  );
  const [confirmedEmail, setConfirmedEmail] = useState("");
  const [recoveryToken, setRecoveryToken] = useState("");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setEmailError("");
    setSecurityAnswerError("");
    setPasswordError("");
    setPasswordStrengthError("");

    try {
      setIsSubmitting(true);

      if (step === "email") {
        const response = await startPasswordRecovery({ email });
        setConfirmedEmail(response.email);
        setEmail(response.email);
        setSecurityAnswer("");
        setSecurityQuestionLabel(response.securityQuestionLabel || "");
        setStep("security-answer");
        setToastMessage(response.message);
        return;
      }

      if (step === "security-answer") {
        const response = await verifyPasswordRecovery({
          email: confirmedEmail,
          securityAnswer,
        });
        setRecoveryToken(response.recoveryToken || "");
        setStep("password");
        setPassword("");
        setConfirmPassword("");
        setPasswordStrength(null);
        setToastMessage(response.message);
        return;
      }

      if (!passwordStrength?.isStrong) {
        setPasswordStrengthError(
          "Please choose a stronger password before continuing.",
        );
        setToastMessage(null);
        return;
      }

      if (password !== confirmPassword) {
        setPasswordError("Passwords do not match.");
        setToastMessage(null);
        return;
      }

      const response = await resetRecoveredPassword({
        recoveryToken,
        password,
      });
      navigate("/login", {
        replace: true,
        state: {
          recoveredEmail: response.email,
          recoveryMessage: response.message,
        },
      });
      return;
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
          : "Failed to recover password.";

      if (step === "email") {
        setEmailError(message);
      } else if (step === "security-answer") {
        setSecurityAnswerError(message);
      } else {
        setPasswordError(message);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (!password || step !== "password") {
      setPasswordStrength(null);
      setPasswordStrengthError("");
      setIsCheckingPassword(false);
      return;
    }

    const timeoutId = window.setTimeout(async () => {
      try {
        setIsCheckingPassword(true);
        const result = await checkPasswordStrength(password);
        setPasswordStrength(result);
        setPasswordStrengthError("");
      } catch (error) {
        setPasswordStrength(null);
        setPasswordStrengthError("Password checker is unavailable right now.");
      } finally {
        setIsCheckingPassword(false);
      }
    }, 350);

    return () => window.clearTimeout(timeoutId);
  }, [password, step]);

  useEffect(() => {
    if (step !== "password" || !confirmPassword) {
      setPasswordError("");
      return;
    }

    if (password !== confirmPassword) {
      setPasswordError("Passwords do not match.");
      return;
    }

    setPasswordError("");
  }, [password, confirmPassword, step]);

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
    return <Navigate to="/account" replace />;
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

      <div className="auth-shell w-full max-w-xl p-6 sm:p-8 md:p-10">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-light-accent-blue/25 bg-primary-blue/20 text-light-accent-blue">
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="auth-kicker mt-5">Recover Password</p>
          <h1 className="auth-title">Verify your account details</h1>
          <p className="auth-support mx-auto">
            {step === "email"
              ? "Enter the email address you used during sign-up to start account recovery."
              : step === "security-answer"
                ? "We found a matching email. Answer your recovery question to continue."
                : "Your identity is verified. Set a new password for your account."}
          </p>
          <p className="mt-3 text-xs font-semibold uppercase tracking-[0.14em] text-light-accent-blue/65">
            Step {step === "email" ? 1 : step === "security-answer" ? 2 : 3} of
            3
          </p>
        </div>

        <form className="auth-form-panel" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="recoverEmail" className="auth-label">
              Email address <span className="text-red-500">*</span>
            </label>
            <input
              id="recoverEmail"
              type="email"
              placeholder="you@example.com"
              required
              value={email}
              readOnly={step !== "email"}
              onChange={(event) => {
                setEmail(event.target.value);
                setEmailError("");
              }}
              className={`auth-input ${
                emailError ? "border border-red-400 focus:ring-red-100" : ""
              } ${step !== "email" ? "cursor-not-allowed border-light-text/10 bg-card-bg/30 text-muted-gray-blue" : ""}`}
            />
            {emailError ? (
              <p className="mt-2 text-sm text-red-300">{emailError}</p>
            ) : null}
          </div>

          {step === "security-answer" ? (
            <div>
              <label htmlFor="recoverSecurityAnswer" className="auth-label">
                {securityQuestionLabel || "Recovery question"}{" "}
                <span className="text-red-500">*</span>
              </label>
              <input
                id="recoverSecurityAnswer"
                type="text"
                placeholder="Enter your answer"
                required
                value={securityAnswer}
                onChange={(event) => {
                  setSecurityAnswer(event.target.value);
                  setSecurityAnswerError("");
                }}
                className={`auth-input ${
                  securityAnswerError
                    ? "border border-red-400 focus:ring-red-100"
                    : ""
                }`}
              />
              <p className="auth-helper">
                Answer matching is case-insensitive.
              </p>
              {securityAnswerError ? (
                <p className="mt-2 text-sm text-red-300">
                  {securityAnswerError}
                </p>
              ) : null}
            </div>
          ) : null}

          {step === "password" ? (
            <>
              <div>
                <label htmlFor="recoverPassword" className="auth-label">
                  New password <span className="text-red-500">*</span>
                </label>
                <input
                  id="recoverPassword"
                  type="password"
                  placeholder="Enter a new password"
                  required
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setPasswordError("");
                  }}
                  className="auth-input"
                />
                {isCheckingPassword ? (
                  <p className="auth-helper">Checking password strength...</p>
                ) : null}
                {passwordStrength ? (
                  <div className="mt-2 space-y-1">
                    <p
                      className={`text-sm font-medium ${
                        passwordStrength.isStrong
                          ? "text-emerald-300"
                          : "text-amber-300"
                      }`}
                    >
                      Strength: {passwordStrength.strength}
                    </p>
                    <p className="auth-helper mt-0">
                      {passwordStrength.feedback.length > 0
                        ? passwordStrength.feedback.join(" ")
                        : "This password meets the strength requirements."}
                    </p>
                  </div>
                ) : null}
                {passwordStrengthError ? (
                  <p className="mt-2 text-sm text-red-300">
                    {passwordStrengthError}
                  </p>
                ) : null}
              </div>

              <div>
                <label htmlFor="recoverConfirmPassword" className="auth-label">
                  Confirm new password <span className="text-red-500">*</span>
                </label>
                <input
                  id="recoverConfirmPassword"
                  type="password"
                  placeholder="Enter your new password again"
                  required
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  className={`auth-input ${
                    passwordError
                      ? "border border-red-400 focus:ring-red-100"
                      : ""
                  }`}
                />
                {passwordError ? (
                  <p className="mt-2 text-sm text-red-300">{passwordError}</p>
                ) : null}
              </div>
            </>
          ) : null}

          <button
            type="submit"
            disabled={isSubmitting}
            className="app-button-primary w-full"
          >
            {isSubmitting
              ? "Checking..."
              : step === "email"
                ? "Continue"
                : step === "security-answer"
                  ? "Verify Answer"
                  : "Change Password"}
          </button>

          {step !== "email" ? (
            <button
              type="button"
              onClick={() => {
                setStep("email");
                setConfirmedEmail("");
                setRecoveryToken("");
                setSecurityAnswer("");
                setSecurityQuestionLabel("");
                setPassword("");
                setConfirmPassword("");
                setSecurityAnswerError("");
                setPasswordError("");
                setPasswordStrength(null);
                setPasswordStrengthError("");
                setToastMessage(null);
              }}
              className="auth-secondary-button"
            >
              Use a different email
            </button>
          ) : null}
        </form>

        <div className="mt-6 flex justify-center border-t border-[#14275F] pt-5">
          <Link to="/login" className="back-button">
            <ArrowLeft aria-hidden="true" />
            Return to login
          </Link>
        </div>
      </div>
    </div>
  );
}
