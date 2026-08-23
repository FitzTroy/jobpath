import React from "react";
import { ArrowLeft } from "lucide-react";

export type SkillReferenceLevel = {
  proficiencyLevelId: string;
  level: string;
  description: string | null;
  underpinningKnowledge: string[] | null;
  skillsApplication: string[] | null;
};

type SkillReferenceDetailProps = {
  kind: "Functional" | "Enabling";
  title?: string;
  category?: string;
  relatedCategory?: string;
  description?: string;
  rangeOfApplication?: string | null;
  levelOrder: string[];
  levels: Array<SkillReferenceLevel | null>;
  loading: boolean;
  error: string | null;
  onBack: () => void;
};

function ProficiencyCode({ code }: { code?: string }) {
  if (!code || code.toLowerCase() === "none") {
    return <span className="text-xs text-light-text/35">Not defined</span>;
  }

  return (
    <span className="inline-flex min-h-9 max-w-full items-center justify-center rounded-lg border border-light-accent-blue/30 bg-primary-blue/25 px-2.5 py-1.5 text-center text-xs font-bold leading-5 text-light-text">
      <span className="[overflow-wrap:anywhere]">
        {code.split("-").map((segment, index, segments) => (
          <React.Fragment key={`${segment}-${index}`}>
            {segment}
            {index < segments.length - 1 ? (
              <>
                -<wbr />
              </>
            ) : null}
          </React.Fragment>
        ))}
      </span>
    </span>
  );
}

function ReferenceSection({
  title,
  levels,
  renderLevel,
}: {
  title: string;
  levels: Array<SkillReferenceLevel | null>;
  renderLevel: (
    level: SkillReferenceLevel | null,
    index: number,
  ) => React.ReactNode;
}) {
  return (
    <section className="border-t border-[#14275F]">
      <h3 className="reference-heading">{title}</h3>
      <div
        className="grid divide-x divide-[#14275F]"
        style={{
          gridTemplateColumns: `repeat(${levels.length}, minmax(0, 1fr))`,
        }}
      >
        {levels.map((level, index) => (
          <div
            key={`${title}-${level?.level ?? index}`}
            className="min-w-0 px-4 py-5 text-sm leading-7 text-light-text/82"
          >
            {renderLevel(level, index)}
          </div>
        ))}
      </div>
    </section>
  );
}

function ReferenceList({ items }: { items?: string[] | null }) {
  if (!items?.length) {
    return <span className="text-light-text/35">No details provided.</span>;
  }

  return (
    <ul className="space-y-2 pl-4 marker:text-light-accent-blue">
      {items.map((item, index) => (
        <li key={`${item}-${index}`} className="list-disc pl-1">
          {item}
        </li>
      ))}
    </ul>
  );
}

export default function SkillReferenceDetail({
  kind,
  title,
  category,
  relatedCategory,
  description,
  rangeOfApplication,
  levelOrder,
  levels,
  loading,
  error,
  onBack,
}: SkillReferenceDetailProps) {
  const matrixMinWidth =
    levelOrder.length > 3 ? "min-w-[960px]" : "min-w-[720px]";

  return (
    <div className="page-panel-strong p-5 sm:p-8">
      <div className="flex flex-col gap-5 border-b border-[#14275F] pb-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="section-label">{kind} skill reference</p>
          <h2 className="section-title mt-2">
            {loading
              ? `Loading ${kind.toLowerCase()} skill...`
              : title || `${kind} Skills`}
          </h2>
          <p className="body-copy mt-3">
            {description ||
              `Detailed ${kind.toLowerCase()} skill profile and proficiency guidance.`}
          </p>
        </div>
        <button type="button" onClick={onBack} className="back-button shrink-0">
          <ArrowLeft aria-hidden="true" />
          Back
        </button>
      </div>

      {error ? <div className="mt-5 text-red-200">{error}</div> : null}

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <div className="metadata-block border-light-accent-blue/55">
          <p className="metadata-label">Category</p>
          <p className="mt-1 font-semibold text-light-text">
            {category || "Not provided"}
          </p>
        </div>
        <div className="metadata-block">
          <p className="metadata-label">Related category</p>
          <p className="mt-1 font-semibold text-light-text">
            {relatedCategory || "Not provided"}
          </p>
        </div>
      </div>

      <section className="mt-7">
        <div className="mb-4">
          <p className="section-label">Level comparison</p>
          <h3 className="mt-1 text-xl font-bold text-light-text">
            Proficiency guidance
          </h3>
        </div>
        <div className="dense-scroll-shell">
          <div className={matrixMinWidth}>
            <div
              className="grid divide-x divide-[#14275F] bg-[#17316F]"
              style={{
                gridTemplateColumns: `repeat(${levelOrder.length}, minmax(0, 1fr))`,
              }}
            >
              {levelOrder.map((level, index) => (
                <div key={level} className="px-4 py-4 text-center">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-light-text/60">
                    Level
                  </p>
                  <p className="mt-1 text-base font-bold text-light-text">
                    {level}
                  </p>
                  <div className="mt-3">
                    <ProficiencyCode code={levels[index]?.proficiencyLevelId} />
                  </div>
                </div>
              ))}
            </div>

            <ReferenceSection
              title="Proficiency description"
              levels={levels}
              renderLevel={(level) =>
                level?.description || (
                  <span className="text-light-text/35">
                    No description provided.
                  </span>
                )
              }
            />
            <ReferenceSection
              title="Underpinning knowledge"
              levels={levels}
              renderLevel={(level) => (
                <ReferenceList items={level?.underpinningKnowledge} />
              )}
            />
            <ReferenceSection
              title="Skills application"
              levels={levels}
              renderLevel={(level) => (
                <ReferenceList items={level?.skillsApplication} />
              )}
            />
          </div>
        </div>
      </section>

      <section className="content-section mt-7 pt-6">
        <p className="section-label">Application context</p>
        <h3 className="mt-1 text-xl font-bold text-light-text">
          Range of application
        </h3>
        <p className="mt-3 max-w-[85ch] leading-7 text-light-text/78">
          {rangeOfApplication || "No range of application has been provided."}
        </p>
      </section>

      <p className="source-note mt-6">
        Data source:{" "}
        <a
          href="https://bit.ly/psf-aai?r=qr"
          target="_blank"
          rel="noopener noreferrer"
          className="source-link"
        >
          Philippine Skills Framework - AI Initiative (PSF-AAI)
        </a>
      </p>
    </div>
  );
}
