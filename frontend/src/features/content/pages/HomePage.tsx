import React, { useEffect, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  BriefcaseBusiness,
  GraduationCap,
  Layers3,
  Map,
  Route,
  ScanLine,
  Sparkles,
  Upload,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuthStore } from "../../../store/auth/authStore";

type FeaturePanelProps = {
  eyebrow: string;
  title: string;
  description?: string;
  chips?: string[];
  actionLabel: string;
  actionNote: string;
  secondaryNote?: string;
  icon: LucideIcon;
  onAction: () => void;
  variant?: "primary" | "secondary";
};

type ResourceCardProps = {
  title: string;
  description: string;
  to: string;
  icon: LucideIcon;
};

const resources: ResourceCardProps[] = [
  {
    title: "Career Map",
    description:
      "Explore different career paths and progression levels in the data and technology industry.",
    to: "/career-map",
    icon: Map,
  },
  {
    title: "Careers Overview",
    description:
      "Explore different careers and their definitions in the data and technology industry.",
    to: "/careers-overview",
    icon: BriefcaseBusiness,
  },
  {
    title: "PQF Level Descriptions",
    description:
      "Explore the PQF level descriptions and understand the expectations for each level.",
    to: "/PQFLevelDescription",
    icon: BookOpen,
  },
  {
    title: "Skills Map",
    description:
      "Discover the essential skills required for each career path and assess your proficiency.",
    to: "/skill-map",
    icon: Route,
  },
  {
    title: "Skills Overview",
    description:
      "Discover the different skills and their levels across various career paths.",
    to: "/skills-overview",
    icon: Layers3,
  },
  {
    title: "PSF Level Descriptions",
    description:
      "Explore the PSF level descriptions and understand the expectations for each level.",
    to: "/FSCProficiencyLevelDescriptions",
    icon: GraduationCap,
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const hydrated = useAuthStore((state) => state.hydrated);
  const [toastMessage, setToastMessage] = useState<string[] | null>(null);

  useEffect(() => {
    if (!toastMessage) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setToastMessage(null);
    }, 5000);

    return () => window.clearTimeout(timeoutId);
  }, [toastMessage]);

  const handleGetStarted = () => {
    if (!hydrated) {
      return;
    }

    if (!user) {
      setToastMessage([
        "Please log in first to access the self-assessment feature and continue with career selection.",
        "Click the profile button in the top right corner to sign in or create an account.",
      ]);
      return;
    }

    navigate("/career-select");
  };

  const handleCvUpload = () => {
    if (!hydrated) {
      return;
    }

    if (!user) {
      setToastMessage([
        "Please log in first to access the self-assessment feature and continue with career selection.",
        "Click the profile button in the top right corner to sign in or create an account.",
      ]);
      return;
    }

    navigate("/cv-upload");
  };

  return (
    <div className="space-y-12 py-2">
      {toastMessage ? (
        <div className="fixed left-1/2 top-6 z-[100] w-[min(92vw,32rem)] -translate-x-1/2 rounded-3xl border border-light-accent-blue/40 bg-gradient-to-r from-primary-blue via-accent-blue to-light-accent-blue p-[1px] shadow-[0_20px_60px_rgba(25,82,215,0.35)]">
          <div className="flex items-start gap-3 rounded-[calc(1.5rem-1px)] bg-deep-bg/95 px-5 py-4 text-light-text backdrop-blur-md">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-light-accent-blue/20 text-lg font-bold text-light-accent-blue">
              !
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold uppercase tracking-[0.2em] text-soft-lavender-blue">
                Notice
              </div>
              <div className="mt-1 space-y-2 text-base font-semibold leading-6 text-light-text">
                {toastMessage.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setToastMessage(null)}
              className="ml-auto rounded-full px-2 py-1 text-sm font-semibold text-light-text/70 transition hover:bg-light-text/10 hover:text-light-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-accent-blue"
              aria-label="Dismiss notification"
            >
              X
            </button>
          </div>
        </div>
      ) : null}

      <section className="relative overflow-hidden rounded-[2rem] border border-light-text/15 bg-[linear-gradient(135deg,rgba(7,24,84,0.92),rgba(11,41,152,0.72))] px-6 py-11 shadow-2xl backdrop-blur-lg sm:px-8 md:px-12 md:py-14">
        <div className="absolute inset-0 opacity-[0.08] [background-image:linear-gradient(rgba(232,237,248,0.7)_1px,transparent_1px),linear-gradient(90deg,rgba(232,237,248,0.7)_1px,transparent_1px)] [background-size:42px_42px]" />
        <div className="absolute -right-16 top-10 h-56 w-56 rounded-full bg-light-accent-blue/18 blur-3xl" />
        <div className="absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-primary-blue/20 blur-3xl" />

        <div className="relative grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-light-text/15 bg-light-text/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-soft-lavender-blue">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Career intelligence
            </div>
            <h2 className="max-w-[650px] text-[clamp(2.25rem,4vw,3.75rem)] font-bold leading-[1.08] text-light-text">
              Discover Your Career Path
            </h2>
            <p className="mt-4 max-w-[62ch] text-base leading-7 text-light-text/88 md:text-lg">
              Navigate your professional journey with personalized career
              insights and skill assessments. Let us help you map out your
              future in the data and technology field.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={handleGetStarted}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary-blue to-light-accent-blue px-7 py-3 text-base font-bold text-light-text shadow-[0_16px_32px_rgba(25,82,215,0.28)] transition hover:-translate-y-0.5 hover:from-accent-blue hover:to-primary-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-accent-blue active:translate-y-0"
              >
                Get Started
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => navigate("/how-it-works")}
                className="inline-flex min-h-12 items-center justify-center rounded-xl border border-light-accent-blue/35 bg-navy-bg/70 px-7 py-3 text-base font-bold text-light-text transition hover:-translate-y-0.5 hover:bg-card-bg/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-accent-blue active:translate-y-0"
              >
                Learn More
              </button>
            </div>
          </div>

          <HeroPreview />
        </div>
      </section>

      <FeaturePanel
        eyebrow="New Feature"
        title="Upload your CV and get a recommended JobPath without going through the full questionnaire"
        description="Scan a resume or written skills profile and jump straight into a recommendation backed by the same Job-Path framework."
        chips={[
          "PDF, DOCX, or pasted text",
          "Instant recommendation",
          "Strengths and skill gaps",
        ]}
        actionLabel="Upload CV / Resume"
        actionNote="Skip straight to the CV scanner"
        secondaryNote="Best for users who already have resume or a written skills profile."
        icon={Upload}
        onAction={handleCvUpload}
        variant="primary"
      />

      <FeaturePanel
        eyebrow="New Information"
        title="Develop a Program or Curriculum Outline from Skills Framework"
        description="Turn framework skills into a structured curriculum outline for program planning."
        actionLabel="Develop Curriculum"
        actionNote="Create a Curriculum Outline from the Skills Framework"
        icon={BookOpen}
        onAction={() => navigate("/curriculum-development")}
        variant="secondary"
      />

      <section>
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-soft-lavender-blue">
              Resources
            </p>
            <h2 className="mt-2 text-[clamp(1.65rem,2.5vw,2.3rem)] font-bold leading-tight text-light-text">
              Explore the Job-Path framework
            </h2>
          </div>
          <p className="max-w-[52ch] text-sm leading-6 text-light-text/72">
            Jump into maps, overviews, and level descriptions while keeping the
            same framework context.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {resources.map((resource) => (
            <ResourceCard key={resource.to} {...resource} />
          ))}
        </div>
      </section>
    </div>
  );
}

function HeroPreview() {
  return (
    <div
      className="relative mx-auto w-full max-w-[520px] lg:ml-auto"
      aria-hidden="true"
    >
      <div className="absolute left-8 right-8 top-1/2 h-px bg-gradient-to-r from-transparent via-light-accent-blue/45 to-transparent" />
      <div className="grid gap-4">
        <div className="ml-auto w-[78%] rounded-2xl border border-light-text/12 bg-deep-bg/72 p-4 shadow-[0_18px_40px_rgba(1,12,52,0.28)]">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-soft-lavender-blue">
                Top Match
              </p>
              <p className="mt-2 text-lg font-bold text-light-text">
                AI Engineer
              </p>
            </div>
            <div className="rounded-full bg-light-accent-blue/18 px-3 py-1 text-sm font-bold text-light-accent-blue">
              92%
            </div>
          </div>
          <div className="mt-4 h-2 rounded-full bg-light-text/10">
            <div className="h-full w-[92%] rounded-full bg-gradient-to-r from-light-accent-blue to-soft-lavender-blue" />
          </div>
        </div>

        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          <div className="rounded-2xl border border-light-text/10 bg-card-bg/34 p-4">
            <ScanLine className="h-6 w-6 text-light-accent-blue" />
            <p className="mt-3 text-sm font-semibold text-light-text">
              Assess skills
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-full border border-light-accent-blue/30 bg-light-accent-blue/15">
            <ArrowRight className="h-5 w-5 text-light-accent-blue" />
          </div>
          <div className="rounded-2xl border border-light-text/10 bg-card-bg/34 p-4">
            <Route className="h-6 w-6 text-light-accent-blue" />
            <p className="mt-3 text-sm font-semibold text-light-text">
              Map pathway
            </p>
          </div>
        </div>

        <div className="mr-auto w-[82%] rounded-2xl border border-light-text/12 bg-navy-bg/80 p-4 shadow-[0_16px_34px_rgba(1,12,52,0.24)]">
          <div className="flex items-center gap-3">
            {[0, 1, 2].map((index) => (
              <span
                key={index}
                className="h-3 w-3 rounded-full bg-light-accent-blue"
                style={{ opacity: 1 - index * 0.22 }}
              />
            ))}
            <span className="h-px flex-1 bg-light-text/14" />
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2">
            <div className="h-16 rounded-xl bg-light-accent-blue/24" />
            <div className="h-16 rounded-xl bg-primary-blue/45" />
            <div className="h-16 rounded-xl bg-soft-lavender-blue/20" />
          </div>
        </div>
      </div>
    </div>
  );
}

function FeaturePanel({
  eyebrow,
  title,
  description,
  chips,
  actionLabel,
  actionNote,
  secondaryNote,
  icon: Icon,
  onAction,
  variant = "primary",
}: FeaturePanelProps) {
  const isPrimary = variant === "primary";

  return (
    <section
      className={`relative overflow-hidden rounded-[2rem] border border-light-text/14 bg-[linear-gradient(135deg,rgba(7,24,84,0.88),rgba(11,41,152,0.58))] px-6 py-8 shadow-2xl backdrop-blur-lg sm:px-8 md:px-10 ${
        isPrimary ? "md:py-10" : "md:py-8"
      }`}
    >
      <div className="absolute -right-14 top-0 h-40 w-40 rounded-full bg-light-accent-blue/16 blur-3xl" />
      <div className="absolute bottom-0 left-8 h-28 w-28 rounded-full bg-primary-blue/16 blur-3xl" />

      <div className="relative grid gap-7 lg:grid-cols-[1fr_minmax(260px,360px)] lg:items-center">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-light-text/20 bg-light-text/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-light-text">
            <span className="inline-block h-2 w-2 rounded-full bg-[#E8EDF8]" />
            {eyebrow}
          </div>
          <h3 className="mt-4 max-w-4xl text-[clamp(1.65rem,2.5vw,2.3rem)] font-bold leading-tight text-light-text">
            {title}
          </h3>
          {description ? (
            <p className="mt-3 max-w-[62ch] text-base leading-7 text-light-text/76">
              {description}
            </p>
          ) : null}
          {chips && chips.length > 0 ? (
            <div className="mt-5 flex flex-wrap gap-2">
              {chips.map((chip) => (
                <span
                  key={chip}
                  className="rounded-full border border-light-text/16 bg-light-text/10 px-3 py-1.5 text-xs font-semibold text-light-text/85"
                >
                  {chip}
                </span>
              ))}
            </div>
          ) : null}
        </div>

        <div className="rounded-2xl border border-light-text/12 bg-light-text/[0.06] p-5 shadow-[0_16px_36px_rgba(1,12,52,0.2)]">
          <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-light-accent-blue/18 text-light-accent-blue">
            <Icon className="h-7 w-7" aria-hidden="true" />
          </div>
          <button
            type="button"
            onClick={onAction}
            className="group inline-flex min-h-12 w-full items-center justify-between gap-3 rounded-xl border border-light-accent-blue/30 bg-primary-blue/80 px-5 py-3 text-left font-bold text-light-text shadow-[0_14px_30px_rgba(25,82,215,0.24)] transition hover:-translate-y-0.5 hover:bg-primary-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-accent-blue active:translate-y-0"
          >
            <span>
              {actionLabel}
              <span className="mt-1 block text-sm font-semibold text-light-text/76">
                {actionNote}
              </span>
            </span>
            <ArrowRight
              className="h-5 w-5 shrink-0 transition group-hover:translate-x-1"
              aria-hidden="true"
            />
          </button>
          {secondaryNote ? (
            <p className="mt-3 text-sm leading-6 text-light-text/70">
              {secondaryNote}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function ResourceCard({
  title,
  description,
  to,
  icon: Icon,
}: ResourceCardProps) {
  return (
    <Link
      to={to}
      className="group relative flex min-h-[220px] flex-col overflow-hidden rounded-2xl border border-light-text/12 bg-[linear-gradient(135deg,rgba(7,24,84,0.82),rgba(11,41,152,0.46))] p-6 shadow-[0_16px_34px_rgba(1,12,52,0.22)] transition hover:-translate-y-1 hover:border-light-accent-blue/38 hover:shadow-[0_22px_46px_rgba(1,12,52,0.32)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-accent-blue"
    >
      <span className="absolute inset-x-6 top-0 h-1 rounded-b-full bg-gradient-to-r from-light-accent-blue/80 via-soft-lavender-blue/60 to-transparent" />
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-light-accent-blue/18 text-light-accent-blue">
        <Icon className="h-7 w-7" aria-hidden="true" />
      </div>
      <h3 className="text-xl font-bold leading-tight text-light-text">
        {title}
      </h3>
      <p className="mt-3 flex-1 text-sm leading-6 text-light-text/76">
        {description}
      </p>
      <span className="mt-5 inline-flex items-center gap-2 self-start text-sm font-bold text-light-accent-blue">
        Explore
        <ArrowRight
          className="h-4 w-4 transition group-hover:translate-x-1"
          aria-hidden="true"
        />
      </span>
    </Link>
  );
}
