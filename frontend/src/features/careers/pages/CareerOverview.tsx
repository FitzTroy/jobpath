import React, { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { levels, tracks } from "../data/careerData";
import {
  fetchCareerSummaries,
  type CareerSummary,
} from "../../../services/api/api";
import { useCareerStore } from "../../../store/careers/careerStore";

export default function CareerOverview() {
  const trackOptions = useMemo(() => [...tracks], []);

  const activeTrack = useCareerStore((state) => state.activeTrack);
  const setActiveTrack = useCareerStore((state) => state.setActiveTrack);

  const [careers, setCareers] = useState<CareerSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mergedLevels = useMemo(() => {
    const merged: string[] = [];
    for (let i = 0; i < levels.length; i += 1) {
      const current = levels[i];
      const next = levels[i + 1];

      if (current === "Senior Director" && next === "Director") {
        merged.push("Senior Director / Director");
        i += 1;
        continue;
      }

      if (current === "Senior Manager" && next === "Manager") {
        merged.push("Senior Manager / Manager");
        i += 1;
        continue;
      }

      merged.push(current);
    }
    return merged;
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadCareers() {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchCareerSummaries();
        if (!cancelled) {
          setCareers(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (!cancelled) {
          setError("Failed to load careers.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadCareers();
    return () => {
      cancelled = true;
    };
  }, []);

  const levelLabelForCareer = useMemo(() => {
    const map = new Map<string, string>();
    map.set("Senior Director", "Senior Director / Director");
    map.set("Director", "Senior Director / Director");
    map.set("Senior Manager", "Senior Manager / Manager");
    map.set("Manager", "Senior Manager / Manager");
    return map;
  }, []);

  const careersByLevel = useMemo(() => {
    const grouped = new Map<string, CareerSummary[]>();
    mergedLevels.forEach((level) => grouped.set(level, []));

    careers.forEach((career) => {
      const rawLevel = career.careerLevel?.trim();
      if (!rawLevel) {
        return;
      }
      const normalizedLevel = levelLabelForCareer.get(rawLevel) ?? rawLevel;
      const levelKey = grouped.has(normalizedLevel)
        ? normalizedLevel
        : rawLevel;
      const existing = grouped.get(levelKey);
      if (!existing) {
        return;
      }

      const path = career.careerPath;
      const matchesTrack = Array.isArray(path)
        ? path.includes(activeTrack)
        : path === activeTrack;
      if (!matchesTrack) {
        return;
      }
      existing.push(career);
    });

    return grouped;
  }, [activeTrack, careers, levelLabelForCareer, mergedLevels]);

  const activeTrackCareerCount = useMemo(
    () =>
      Array.from(careersByLevel.values()).reduce(
        (total, levelCareers) => total + levelCareers.length,
        0,
      ),
    [careersByLevel],
  );

  function getFirstSentence(text?: string) {
    if (!text) {
      return "No description available.";
    }
    const match = text.match(/[^.!?]+[.!?]/);
    return match ? match[0].trim() : text.trim();
  }

  // page
  return (
    <div className="page-panel-strong p-6 sm:p-8">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="section-label mb-2">Careers Overview</p>
          <h2 className="section-title">Careers</h2>
          <p className="body-copy mt-2">
            Browse careers by career path and level.
          </p>
          <p className="body-copy mt-1">
            Select a track to view the careers available within that track.
          </p>
        </div>
        <Link to="/" className="back-button">
          <ArrowLeft aria-hidden="true" />
          Back to Home
        </Link>
      </div>

      <div className="mb-7 rounded-xl border border-[#14275F] bg-deep-bg/42 p-3">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
          <p className="text-sm font-semibold text-light-text">
            Filter by career track
          </p>
          <p className="text-xs font-semibold text-light-accent-blue">
            {loading
              ? "Loading roles..."
              : `${activeTrackCareerCount} roles shown`}
          </p>
        </div>
        <div className="scrollbar-clip flex w-full items-stretch gap-1 overflow-x-auto rounded-xl border border-[#14275F] bg-deep-bg/60 p-1">
          {trackOptions.map((track) => (
            <button
              key={track}
              type="button"
              onClick={() => setActiveTrack(track)}
              className={`min-w-[140px] flex-1 rounded-lg px-4 py-2.5 text-center text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-accent-blue ${
                activeTrack === track
                  ? "bg-primary-blue text-light-text shadow-[0_8px_20px_rgba(25,82,215,0.3)]"
                  : "text-light-text/70 hover:bg-[#17316F] hover:text-light-text"
              }`}
            >
              {track}
            </button>
          ))}
        </div>
      </div>

      <div className="text-light-text">
        {error ? <div className="text-red-200 mb-4">{error}</div> : null}
        <div className="grid gap-4 lg:grid-cols-2">
          {mergedLevels.map((level) => (
            <div
              key={level}
              className="relative flex min-h-[250px] flex-col overflow-hidden rounded-xl border border-[#14275F] bg-deep-bg/38 p-5 shadow-[0_14px_34px_rgba(1,12,52,0.18)]"
            >
              <div className="relative -mx-5 -mt-5 mb-2 flex items-start justify-between gap-4 border-b border-[#14275F] bg-[#10245F] px-5 py-4">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-[0.16em] text-light-accent-blue/70">
                    Career Level
                  </div>
                  <div className="mt-1 text-xl font-semibold text-light-text">
                    {level}
                  </div>
                </div>
                <div className="shrink-0 rounded-lg border border-light-accent-blue/20 bg-light-accent-blue/10 px-3 py-1 text-xs font-semibold text-light-accent-blue">
                  {loading
                    ? "..."
                    : `${careersByLevel.get(level)?.length ?? 0} roles`}
                </div>
              </div>
              <div className="mt-3 text-sm text-white/70">
                {loading
                  ? "Loading careers..."
                  : careersByLevel.get(level)?.length
                    ? null
                    : "No careers available for this level."}
              </div>
              {careersByLevel.get(level)?.length ? (
                <div className="mt-4 grid flex-1 content-start gap-3">
                  {careersByLevel.get(level)?.map((career) => (
                    <Link
                      key={career._id}
                      to={`/careers?careerId=${encodeURIComponent(career.careerId)}`}
                      className="group block rounded-lg border border-[#14275F] bg-navy-bg/35 px-4 py-4 transition hover:-translate-y-0.5 hover:border-light-accent-blue/40 hover:bg-primary-blue/20 hover:shadow-[0_14px_30px_rgba(1,12,52,0.24)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-accent-blue"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="text-sm font-semibold leading-5 text-light-text transition group-hover:text-light-accent-blue">
                          {career.careerTitle}
                        </div>
                        <ArrowUpRight
                          className="h-4 w-4 shrink-0 text-light-accent-blue transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-light-text"
                          aria-hidden="true"
                        />
                      </div>
                      <div className="mt-2 line-clamp-3 text-sm leading-6 text-light-text/68">
                        {getFirstSentence(career.description)}
                      </div>
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
