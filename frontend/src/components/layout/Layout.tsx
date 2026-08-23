import React, { useEffect, useState } from "react";
import { Download, ExternalLink, X } from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { fetchCurrentUser } from "../../services/api/api";
import { useAuthStore } from "../../store/auth/authStore";

type Props = { children: React.ReactNode };

export default function Layout({ children }: Props) {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const hydrated = useAuthStore((state) => state.hydrated);
  const setUser = useAuthStore((state) => state.setUser);
  const setHydrated = useAuthStore((state) => state.setHydrated);
  const [userLabel, setUserLabel] = useState("User");
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showPsfNotice, setShowPsfNotice] = useState(false);

  useEffect(() => {
    const syncAuthState = async () => {
      try {
        const response = await fetchCurrentUser();
        setUser(response.user);
      } catch {
        setUser(null);
      } finally {
        setHydrated(true);
      }
    };

    if (!hydrated) {
      void syncAuthState();
    }
  }, [hydrated, setHydrated, setUser]);

  useEffect(() => {
    const nextLabel = user?.firstName?.trim() || user?.email?.trim() || "User";
    setUserLabel(nextLabel);
  }, [user]);

  useEffect(() => {
    if (!toastMessage) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setToastMessage(null);
    }, 3000);

    return () => window.clearTimeout(timeoutId);
  }, [toastMessage]);

  useEffect(() => {
    if (!showPsfNotice) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setShowPsfNotice(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [showPsfNotice]);

  function handleNotImplementedClick(
    event: React.MouseEvent<HTMLAnchorElement>,
  ) {
    event.preventDefault();
    setToastMessage("Function not yet implemented");
  }

  function handleQuickLinkClick() {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }

  return (
    <>
      {toastMessage ? (
        <div className="fixed left-1/2 top-6 z-[100] w-[min(92vw,28rem)] -translate-x-1/2 rounded-3xl border border-light-accent-blue/40 bg-gradient-to-r from-primary-blue via-accent-blue to-light-accent-blue p-[1px] shadow-[0_20px_60px_rgba(25,82,215,0.35)]">
          <div className="rounded-[calc(1.5rem-1px)] bg-deep-bg/95 px-5 py-4 text-light-text backdrop-blur-md">
            <div className="text-sm font-semibold uppercase tracking-[0.2em] text-soft-lavender-blue">
              Notice
            </div>
            <p className="mt-2 text-base font-semibold text-light-text">
              {toastMessage}
            </p>
          </div>
        </div>
      ) : null}

      {showPsfNotice ? (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-deep-bg/80 px-4 backdrop-blur-sm"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowPsfNotice(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="psf-notice-title"
            aria-describedby="psf-notice-description"
            className="relative w-full max-w-md rounded-2xl border border-light-accent-blue/35 bg-navy-bg p-6 text-light-text shadow-[0_24px_80px_rgba(1,12,52,0.65)] sm:p-7"
          >
            <button
              type="button"
              onClick={() => setShowPsfNotice(false)}
              className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full text-muted-gray-blue transition hover:bg-light-text/10 hover:text-light-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-accent-blue"
              aria-label="Close document notice"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-light-accent-blue/30 bg-primary-blue/25 text-light-accent-blue">
              <Download className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 id="psf-notice-title" className="mt-5 text-xl font-bold">
              PSF-AAI document notice
            </h2>
            <p
              id="psf-notice-description"
              className="mt-3 text-sm leading-6 text-muted-gray-blue"
            >
              If the document pages do not display or work properly in the
              online viewer, download the document to view all pages on your
              device.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowPsfNotice(false)}
                className="auth-secondary-button sm:w-auto"
              >
                Cancel
              </button>
              <a
                href="https://bit.ly/psf-aai?r=qr"
                target="_blank"
                rel="noreferrer"
                onClick={() => setShowPsfNotice(false)}
                className="app-button-primary inline-flex justify-center gap-2 sm:w-auto"
              >
                Open document
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      ) : null}

      <header className="border-b border-light-text/10 bg-navy-bg/75 shadow-lg backdrop-blur-md">
        <div className="app-container py-4">
          <div className="flex items-center justify-between">
            <Link
              to="/"
              className="flex items-center gap-3 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-accent-blue"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-light-text shadow-[0_0_24px_rgba(102,149,227,0.3)]">
                <span className="text-xl font-bold text-primary-blue">JP</span>
              </div>
              <h1 className="text-2xl font-bold text-light-text">JOB-PATH</h1>
            </Link>

            <nav
              className="hidden flex-1 justify-center gap-2 md:flex"
              aria-label="Primary navigation"
            >
              <NavLink
                to="/"
                className={({ isActive }) =>
                  isActive
                    ? "relative rounded-xl bg-card-bg/60 px-4 py-2 text-sm font-bold text-light-text shadow-[0_10px_24px_rgba(1,12,52,0.18)] after:absolute after:bottom-1 after:left-4 after:right-4 after:h-0.5 after:rounded-full after:bg-light-accent-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-accent-blue"
                    : "rounded-xl px-4 py-2 text-sm font-semibold text-light-text/85 transition hover:bg-light-accent-blue/20 hover:text-light-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-accent-blue"
                }
              >
                HOME
              </NavLink>
              <NavLink
                to="/how-it-works"
                className={({ isActive }) =>
                  isActive
                    ? "relative rounded-xl bg-card-bg/60 px-4 py-2 text-sm font-bold text-light-text shadow-[0_10px_24px_rgba(1,12,52,0.18)] after:absolute after:bottom-1 after:left-4 after:right-4 after:h-0.5 after:rounded-full after:bg-light-accent-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-accent-blue"
                    : "rounded-xl px-4 py-2 text-sm font-semibold text-light-text/85 transition hover:bg-light-accent-blue/20 hover:text-light-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-accent-blue"
                }
              >
                How It Works
              </NavLink>
              <NavLink
                to="/about-us"
                className={({ isActive }) =>
                  isActive
                    ? "relative rounded-xl bg-card-bg/60 px-4 py-2 text-sm font-bold text-light-text shadow-[0_10px_24px_rgba(1,12,52,0.18)] after:absolute after:bottom-1 after:left-4 after:right-4 after:h-0.5 after:rounded-full after:bg-light-accent-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-accent-blue"
                    : "rounded-xl px-4 py-2 text-sm font-semibold text-light-text/85 transition hover:bg-light-accent-blue/20 hover:text-light-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-accent-blue"
                }
              >
                About Us
              </NavLink>
            </nav>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => navigate(user ? "/account" : "/login")}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-light-text/10 bg-light-text/95 py-1.5 pl-4 pr-1.5 text-sm font-bold text-primary-blue shadow-[0_10px_24px_rgba(1,12,52,0.2)] transition hover:-translate-y-0.5 hover:bg-[#d7e5ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-accent-blue"
                aria-label={user ? "Open account page" : "Open login page"}
              >
                <span className="max-w-28 truncate">{userLabel}</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-blue/10">
                  <svg
                    className="h-5 w-5 text-primary-blue"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                    aria-hidden="true"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                      clipRule="evenodd"
                    />
                  </svg>
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="app-container min-w-0 py-8 sm:py-10">{children}</main>

      <footer className="mt-16 border-t border-light-text/10 bg-navy-bg/72 backdrop-blur-md">
        <div className="app-container py-10">
          <div className="grid gap-9 md:grid-cols-4">
            <div>
              <h4 className="mb-5 text-lg font-bold text-light-text">
                About JOB-PATH
              </h4>
              <p className="text-sm leading-6 text-muted-gray-blue">
                Empowering professionals to discover and navigate their ideal
                career paths in data and technology.
              </p>
            </div>

            <div>
              <h4 className="mb-5 text-lg font-bold text-light-text">
                Quick Links
              </h4>
              <ul className="space-y-3">
                <li>
                  <Link
                    to="/"
                    onClick={handleQuickLinkClick}
                    className="footer-link"
                  >
                    Home
                  </Link>
                </li>
                <li>
                  <Link
                    to="/about-us"
                    onClick={handleQuickLinkClick}
                    className="footer-link"
                  >
                    About Us
                  </Link>
                </li>
                <li>
                  <Link
                    to="/career-map"
                    onClick={handleQuickLinkClick}
                    className="footer-link"
                  >
                    Career Map
                  </Link>
                </li>
                <li>
                  <Link
                    to="/skill-map"
                    onClick={handleQuickLinkClick}
                    className="footer-link"
                  >
                    Skills Map
                  </Link>
                </li>
                <li>
                  <Link
                    to="/career-select"
                    onClick={handleQuickLinkClick}
                    className="footer-link"
                  >
                    Skill Assessment
                  </Link>
                </li>
                <li>
                  <Link
                    to="/cv-upload"
                    onClick={handleQuickLinkClick}
                    className="footer-link"
                  >
                    CV Upload
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="mb-5 text-lg font-bold text-light-text">
                Resources
              </h4>
              <ul className="space-y-3">
                <li>
                  <a
                    href="#"
                    onClick={handleNotImplementedClick}
                    className="footer-link"
                  >
                    Career Guides
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    onClick={handleNotImplementedClick}
                    className="footer-link"
                  >
                    Skill Development
                  </a>
                </li>
                <li>
                  <Link to="/how-it-works" className="footer-link">
                    FAQ
                  </Link>
                </li>
                <li>
                  <a
                    href="#"
                    onClick={handleNotImplementedClick}
                    className="footer-link"
                  >
                    Support
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setShowPsfNotice(true)}
                    className="footer-link text-left"
                  >
                    PSF-AAI
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="mb-5 text-lg font-bold text-light-text">
                Contact Us
              </h4>
              <ul className="space-y-3">
                <li className="text-sm leading-6 text-muted-gray-blue">
                  Email: jvvelasco@fit.edu.ph
                </li>
                <li className="text-sm leading-6 text-muted-gray-blue">
                  Phone: +63 933 878 3734
                </li>
                <li className="text-sm leading-6 text-muted-gray-blue">
                  Location: Tech Hub, Innovation St.
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8 border-t border-light-text/10 pt-6 text-center">
            <p className="text-sm text-muted-gray-blue">
              Copyright 2026 JOB-PATH. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
