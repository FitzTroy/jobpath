import React from "react";
import { ArrowLeft } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { tracks, levels, roles, Role } from "../data/careerData";

export default function CareerGrid() {
  const navigate = useNavigate();
  const clickableCellClass =
    "group relative flex cursor-pointer items-center justify-center rounded-2xl border border-light-text/10 bg-soft-navy/75 p-3 text-center text-[13px] font-semibold leading-snug text-light-text shadow-[0_10px_24px_rgba(1,12,52,0.22)] transition hover:-translate-y-0.5 hover:border-light-accent-blue/55 hover:bg-primary-blue hover:text-light-text hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-accent-blue";
  const educationalCellClass =
    "group relative flex cursor-pointer items-center justify-center rounded-2xl border border-light-accent-blue/26 bg-light-accent-blue/86 p-3 text-center text-[13px] font-bold leading-snug text-light-text shadow-[0_10px_24px_rgba(37,79,163,0.16)] transition hover:-translate-y-0.5 hover:bg-primary-blue hover:text-light-text hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-accent-blue";
  const headerCellClass =
    "sticky top-0 z-20 flex items-center justify-center rounded-xl bg-gradient-to-br from-primary-blue to-accent-blue px-2 text-center text-sm font-bold leading-snug text-light-text shadow-lg";

  return (
    <div className="mb-8 space-y-5">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="section-label mb-2">Career Framework</p>
          <h2 className="section-title">Career Map</h2>
          <p className="body-copy mt-2">
            Explore different career paths and their progression levels
          </p>
        </div>
        <button onClick={() => navigate(-1)} className="back-button">
          <ArrowLeft aria-hidden="true" />
          Back
        </button>
      </div>

      <div className="page-panel-strong relative overflow-x-auto p-4 sm:p-5">
        {/* GRID */}
        <div
          className="relative grid min-w-[1180px] w-full gap-3"
          style={{
            gridTemplateColumns: `minmax(110px, 160px) minmax(140px, 1fr) repeat(${tracks.length}, minmax(140px, 1fr))`,
            gridAutoRows: "minmax(78px, auto)",
          }}
        >
          {/* Job Level Header */}
          <div
            className={`${headerCellClass} left-0 z-30`}
            style={{ gridColumn: 1, gridRow: 1 }}
          >
            Job Level
          </div>

          {/* Track headers */}
          {tracks.map((track, i) => (
            <div
              key={track}
              className={headerCellClass}
              style={{ gridColumn: i + 3, gridRow: 1 }}
            >
              {track}
            </div>
          ))}

          {/* Educational Level Header */}
          <div
            className={headerCellClass}
            style={{ gridColumn: 2, gridRow: 1 }}
          >
            Educational Level
          </div>

          {/* Level labels */}
          {levels.map((level, i) => (
            <div
              key={level}
              className="sticky left-0 z-10 flex items-center justify-center rounded-xl border border-light-accent-blue/20 bg-deep-bg/95 px-2 text-center text-sm font-bold leading-snug text-light-text shadow-[0_10px_24px_rgba(1,12,52,0.26)]"
              style={{ gridColumn: 1, gridRow: i + 2 }}
            >
              {level}
            </div>
          ))}

          {/* Educational Level cells */}
          {/* Doctoral/ Post Doctoral: C-Level to Director (3 rows) */}
          <Link
            to={`/PQFLevelDescription?education=${encodeURIComponent("Doctoral/ Post Doctoral")}`}
            className={educationalCellClass}
            style={{
              gridColumn: 2,
              gridRow: "2 / span 3",
            }}
          >
            <span>Doctoral/ Post Doctoral</span>
          </Link>

          {/* Post Baccalaureate: Senior Manager to Senior Professional (3 rows) */}
          <Link
            to={`/PQFLevelDescription?education=${encodeURIComponent("Post Baccalaureate")}`}
            className={educationalCellClass}
            style={{
              gridColumn: 2,
              gridRow: "5 / span 3",
            }}
          >
            <span>Post Baccalaureate</span>
          </Link>

          {/* Baccalaureate: Professional (1 row) */}
          <Link
            to={`/PQFLevelDescription?education=${encodeURIComponent("Baccalaureate")}`}
            className={educationalCellClass}
            style={{
              gridColumn: 2,
              gridRow: "8 / span 1",
            }}
          >
            <span>Baccalaureate</span>
          </Link>

          {/* ACT Degree/ NC III, IV, Diploma: Senior Associate (1 row) */}
          <Link
            to={`/PQFLevelDescription?education=${encodeURIComponent("ACT Degree/ NC III, IV, Diploma")}`}
            className={educationalCellClass}
            style={{
              gridColumn: 2,
              gridRow: 9,
            }}
          >
            <span>ACT Degree/ NC III, IV, Diploma</span>
          </Link>

          {/* "NC II, III/ Sr. High School": Associate (1 row) */}
          <Link
            to={`/PQFLevelDescription?education=${encodeURIComponent("NC II, III/ Sr. High School")}`}
            className={educationalCellClass}
            style={{
              gridColumn: 2,
              gridRow: 10,
            }}
          >
            <span>NC II, III/ Sr. High School</span>
          </Link>

          {/* Roles */}
          {roles.map((r: Role) => (
            <Link
              key={r.Id}
              to={`/careers?careerId=${encodeURIComponent(r.Id)}`}
              className={clickableCellClass}
              style={{
                gridColumn: `${r.trackStart + 2} / span ${r.trackSpan}`,
                gridRow: `${r.level + 1} / span ${r.levelSpan ?? 1}`,
              }}
            >
              <span>{r.title}</span>
            </Link>
          ))}
        </div>

        <div className="source-note mt-4">
          <p>
            Data source:
            <a
              href="https://bit.ly/psf-aai?r=qr"
              target="_blank"
              rel="noopener noreferrer"
              className="source-link"
            >
              Philippine Skills Framework – AI Initiative (PSF-AAI)
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
