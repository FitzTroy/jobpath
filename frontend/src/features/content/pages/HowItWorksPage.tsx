import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ModelSnapshotVisualizations } from "../../../components/shared/ModelSnapshotVisualizations";
import {
  fetchRecommendationModelInfo,
  fetchRecommendationModelSnapshot,
  type RecommendationModelInfo,
  type RecommendationModelSnapshot,
} from "../../../services/api/api";

export default function HowItWorksPage() {
  const [modelInfo, setModelInfo] = useState<RecommendationModelInfo | null>(
    null,
  );
  const [modelSnapshot, setModelSnapshot] =
    useState<RecommendationModelSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showVisualizations, setShowVisualizations] = useState(false);
  const [snapshotLoading, setSnapshotLoading] = useState(false);
  const [snapshotError, setSnapshotError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadModelInfo() {
      setLoading(true);
      setError(null);
      try {
        const model = await fetchRecommendationModelInfo();
        if (active) {
          setModelInfo(model);
        }
      } catch {
        if (active) {
          setError(
            "Model details are unavailable right now. Showing the recommendation flow overview instead.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadModelInfo();
    return () => {
      active = false;
    };
  }, []);

  async function handleToggleVisualizations() {
    if (showVisualizations) {
      setShowVisualizations(false);
      return;
    }

    setShowVisualizations(true);
    if (modelSnapshot || snapshotLoading) {
      return;
    }

    setSnapshotLoading(true);
    setSnapshotError(null);
    try {
      const snapshot = await fetchRecommendationModelSnapshot();
      setModelSnapshot(snapshot);
    } catch {
      setSnapshotError(
        "The artifact-backed visualization snapshot is unavailable right now. The live model summary above is still current.",
      );
    } finally {
      setSnapshotLoading(false);
    }
  }

  return (
    <div className="space-y-8 py-4">
      <div className="page-panel-strong p-8 md:p-10">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex-1">
            <p className="section-label mb-3">Recommendation Flow</p>
            <h2 className="section-title mb-4">How JOB-PATH Works</h2>
            <p className="body-copy text-lg">
              JOB-PATH converts your guided assessment answers or CV and resume
              signals into competency scores, runs them through multiple machine
              learning models, and shows why a specific career is recommended
              for you alongside growth gaps and alternative paths. If a CV
              upload is not recognized as a usable resume or skills profile, the
              system may flag it instead of generating a direct recommendation.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <InfoChip label={`Features: ${modelInfo?.featureCount ?? 14}`} />
              <InfoChip
                label={`Career Profiles: ${modelInfo?.classCount ?? 30}`}
              />
              <InfoChip
                label={`Training Samples: ${modelInfo?.sampleCount ?? "N/A"}`}
              />
              <InfoChip
                label={`Data Source: ${modelInfo?.dataSource ?? "System Default"}`}
              />
            </div>
            {loading ? (
              <p className="mt-3 text-sm text-light-accent-blue/90">
                Loading live model details...
              </p>
            ) : null}
            {error ? (
              <p className="mt-3 text-sm text-amber-100/90">{error}</p>
            ) : null}
          </div>
          <Link to="/" className="back-button">
            <span className="text-lg">
              <svg
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="1.5"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 15 3 9m0 0 6-6M3 9h12a6 6 0 0 1 0 12h-3"
                />
              </svg>
            </span>
            Back to Home
          </Link>
        </div>
      </div>

      <section className="page-panel p-5 md:p-6">
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="section-label">Process</p>
            <h3 className="mt-2 text-2xl font-bold text-light-text">
              From input to pathway
            </h3>
          </div>
          <p className="max-w-[46ch] text-sm leading-6 text-light-text/70">
            Each step adds a little more context before the final career match.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <StepCard
            step="1"
            title="Choose Your Input"
            description="You can complete the guided assessment or upload a CV to generate an initial profile."
          />
          <StepCard
            step="2"
            title="Build Competency Signals"
            description={`The system converts your answers or CV evidence into ${modelInfo?.featureCount ?? 14} competency signals.`}
          />
          <StepCard
            step="3"
            title="Run 3 Models"
            description="Recommendations are ranked using Logistic Regression, Random Forest, and Gradient Boosting."
          />
          <StepCard
            step="4"
            title="Compute Ensemble Score"
            description="Final ranking blends the base model outputs into one recommendation score before confidence and gap analysis are applied."
          />
          <StepCard
            step="5"
            title="Explain The Result"
            description="The app shows explainability insights so you can see which signals helped or hurt the top recommendation."
          />
          <StepCard
            step="6"
            title="Highlight Growth Gaps"
            description="You receive development priorities and alternative career options to guide next steps."
          />
        </div>
      </section>

      <div className="app-card border-cyan-200/20 bg-cyan-400/10">
        <p className="section-label">Note</p>
        <h3 className="mt-3 text-2xl font-bold text-light-text">
          When to use manual assessment vs CV upload
        </h3>
        <p className="mt-3 max-w-4xl text-sm leading-7 text-light-text/80">
          The CV reader is useful for a fast starting point, but the guided
          assessment is usually stronger when you want the most accurate fit
          score because resumes often omit context, recent skill growth, and
          work you can do even when it is not spelled out in the document.
        </p>
      </div>

      <div className="page-panel p-8">
        <h3 className="mb-4 text-2xl font-bold text-light-text">
          Current Model Snapshot
        </h3>
        <div className="grid gap-4 md:grid-cols-1">
          <InfoTile
            label="Model Version"
            value={
              modelInfo?.modelVersion ? `v${modelInfo.modelVersion}` : "N/A"
            }
          />
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              void handleToggleVisualizations();
            }}
            className="app-button-secondary rounded-full px-4 py-2 text-sm text-light-accent-blue"
          >
            <span className="text-base">{showVisualizations ? "-" : "+"}</span>
            {showVisualizations
              ? "Hide Visualizations"
              : "View Model Visualizations"}
          </button>
        </div>
        {snapshotLoading ? (
          <p className="mt-3 text-sm text-light-accent-blue/90">
            Loading artifact-backed model visualizations...
          </p>
        ) : null}
        {snapshotError ? (
          <p className="mt-3 text-sm text-amber-100/90">{snapshotError}</p>
        ) : null}
      </div>

      {showVisualizations && modelSnapshot ? (
        <ModelSnapshotVisualizations snapshot={modelSnapshot} />
      ) : null}
    </div>
  );
}

function InfoChip({ label }: { label: string }) {
  return (
    <span className="rounded-full border border-light-text/18 bg-light-text/10 px-3 py-1 text-xs font-medium text-light-text/86">
      {label}
    </span>
  );
}

function StepCard(props: { step: string; title: string; description: string }) {
  return (
    <div className="group relative rounded-2xl border border-light-text/10 bg-deep-bg/35 p-5 shadow-[0_12px_28px_rgba(1,12,52,0.18)] transition hover:-translate-y-0.5 hover:border-light-accent-blue/35 hover:bg-card-bg/24">
      <div className="absolute left-9 top-14 hidden h-[calc(100%-3.5rem)] w-px bg-gradient-to-b from-light-accent-blue/40 to-transparent md:block xl:hidden" />
      <div className="flex items-start gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-light-accent-blue/28 bg-light-accent-blue/14 font-bold text-light-accent-blue shadow-sm">
          {props.step}
        </div>
        <div>
          <h4 className="text-lg font-bold text-light-text">{props.title}</h4>
          <p className="mt-2 text-sm leading-6 text-light-text/76">
            {props.description}
          </p>
        </div>
      </div>
    </div>
  );
}

function InfoTile(props: { label: string; value: string }) {
  return (
    <div className="app-card p-4">
      <p className="text-xs uppercase tracking-wide text-light-text/70">
        {props.label}
      </p>
      <p className="mt-2 text-2xl font-bold text-light-text">{props.value}</p>
    </div>
  );
}
