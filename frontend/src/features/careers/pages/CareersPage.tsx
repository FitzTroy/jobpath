import React, { useEffect, useState } from "react";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  fetchCareerById,
  fetchCareers,
  type Career,
} from "../../../services/api/api";

export default function CareersPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [items, setItems] = useState<Career[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<Career | null>(null);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const queryCareerId = searchParams.get("careerId");

  useEffect(() => {
    let cancelled = false;

    async function loadItems() {
      setLoadingList(true);
      setError(null);
      try {
        const data = await fetchCareers();
        if (!cancelled) {
          setItems(Array.isArray(data) ? data : []);
          if (!Array.isArray(data)) {
            setError("Career list response was not an array.");
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError("Failed to load careers");
        }
      } finally {
        if (!cancelled) {
          setLoadingList(false);
        }
      }
    }

    loadItems();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!items.length) return;
    const nextId = queryCareerId ?? items[0]?.careerId;
    if (nextId && nextId !== selectedId) {
      handleSelect(nextId, false);
    }
  }, [items, queryCareerId, selectedId]);

  async function handleSelect(id: string, updateUrl = true) {
    setSelectedId(id);
    setSelectedItem(null);
    setLoadingDetail(true);
    setError(null);
    if (updateUrl) {
      setSearchParams({ careerId: id }, { replace: true });
    }
    try {
      const item = await fetchCareerById(id);
      setSelectedItem(item);
    } catch (err) {
      setError("Failed to load career details");
    } finally {
      setLoadingDetail(false);
    }
  }

  const workFunctions = Array.isArray(
    selectedItem?.criticalWorkFunctionsandKeyTasks,
  )
    ? selectedItem?.criticalWorkFunctionsandKeyTasks
    : [];
  const functionalSkills = Array.isArray(
    selectedItem?.functionalSkillsandCompetencies,
  )
    ? selectedItem?.functionalSkillsandCompetencies
    : [];
  const enablingSkills = Array.isArray(
    selectedItem?.enablingSkillsandCompetencies,
  )
    ? selectedItem?.enablingSkillsandCompetencies
    : [];

  const functionalSkillRows = functionalSkills.map((skill) => ({
    key: skill.functionalSkillId,
    title: skill.title,
    level: skill.proficiencyLevel,
    to: `/functional-skills?skillId=${encodeURIComponent(skill.functionalSkillId)}`,
  }));
  const enablingSkillRows = enablingSkills.map((skill, index) => ({
    key: `${skill.enablingSkillId}-${index}`,
    title: skill.title,
    level: skill.proficiencyLevel,
    to: `/enabling-skills?skillId=${encodeURIComponent(skill.enablingSkillId)}`,
  }));

  return (
    <div className="page-panel-strong p-5 sm:p-8">
      <div className="flex flex-col gap-5 border-b border-[#14275F] pb-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="section-label">Career reference</p>
          <h2 className="section-title mt-2">
            {selectedItem?.careerTitle ?? "Career Details"}
          </h2>
          <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-light-text/65">
            {selectedItem?.careerId
              ? `${selectedItem.careerLevel} | ${
                  Array.isArray(selectedItem.careerPath)
                    ? selectedItem.careerPath.join(" / ")
                    : selectedItem.careerPath
                }`
              : loadingList
                ? "Loading careers..."
                : ""}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="back-button shrink-0"
        >
          <ArrowLeft aria-hidden="true" />
          Back
        </button>
      </div>

      {error ? <div className="mb-4 text-red-200">{error}</div> : null}

      <div className="mt-7 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.75fr)_minmax(300px,0.85fr)]">
        <main className="page-panel p-5 text-light-text sm:p-7">
          <section>
            <p className="section-label">Role summary</p>
            <h3 className="content-section-title">Job description</h3>
            <p className="mt-4 max-w-[78ch] text-[15px] leading-8 text-light-text/82">
              {loadingDetail
                ? "Loading description..."
                : (selectedItem?.description ?? "No description available.")}
            </p>
          </section>

          <section className="content-section">
            <p className="section-label">Core responsibilities</p>
            <h3 className="content-section-title">Critical work functions</h3>
            <div className="mt-5 space-y-4">
              {loadingDetail ? (
                <div className="text-light-text/70">
                  Loading work functions...
                </div>
              ) : workFunctions.length === 0 ? (
                <div className="text-light-text/70">
                  No work functions available.
                </div>
              ) : (
                workFunctions.map((wf) => (
                  <div
                    key={wf.workFunctionId}
                    className="rounded-lg border border-[#14275F] bg-deep-bg/35 px-5 py-4"
                  >
                    <h4 className="font-semibold leading-6 text-light-text">
                      {wf.workFunctionName}
                    </h4>
                    <ul className="mt-3 space-y-2 pl-5 text-sm leading-6 text-light-text/75 marker:text-light-accent-blue">
                      {(Array.isArray(wf.keyTasks) ? wf.keyTasks : []).map(
                        (task, idx) => (
                          <li
                            key={`${wf.workFunctionId}-${idx}`}
                            className="list-disc pl-1"
                          >
                            {task}
                          </li>
                        ),
                      )}
                    </ul>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="content-section">
            <p className="section-label">Success measures</p>
            <h3 className="content-section-title">Performance expectations</h3>
            <p className="mt-4 max-w-[78ch] text-[15px] leading-8 text-light-text/82">
              {loadingDetail
                ? "Loading expectations..."
                : (selectedItem?.performanceExpectations ??
                  "No expectations listed.")}
            </p>
          </section>

          <div className="source-note mt-8 pt-5">
            <p>
              {loadingDetail ? (
                "Loading data source..."
              ) : (
                <>
                  Data source:
                  <a
                    href="https://bit.ly/psf-aai?r=qr"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="source-link"
                  >
                    Philippine Skills Framework - AI Initiative (PSF-AAI)
                  </a>
                </>
              )}
            </p>
          </div>
        </main>

        <aside className="page-panel p-5 text-light-text sm:p-6">
          <p className="section-label">Role requirements</p>
          <h3 className="mt-1 text-xl font-bold text-light-text">
            Skills and competencies
          </h3>
          <div className="mt-5 space-y-7">
            <CareerSkillList
              title="Functional skills"
              rows={functionalSkillRows}
              loading={loadingDetail}
            />
            <CareerSkillList
              title="Enabling skills"
              rows={enablingSkillRows}
              loading={loadingDetail}
            />
          </div>
        </aside>
      </div>
    </div>
  );
}

function CareerSkillList({
  title,
  rows,
  loading,
}: {
  title: string;
  rows: Array<{ key: string; title: string; level: string; to: string }>;
  loading: boolean;
}) {
  return (
    <section>
      <div className="flex items-center justify-between gap-3 border-b border-[#14275F] pb-2">
        <h4 className="font-semibold text-light-text">{title}</h4>
        <span className="text-xs text-light-text/45">
          {loading ? "..." : `${rows.length} listed`}
        </span>
      </div>
      <div className="divide-y divide-[#14275F]">
        {loading ? (
          <p className="py-4 text-sm text-light-text/55">Loading skills...</p>
        ) : rows.length === 0 ? (
          <p className="py-4 text-sm text-light-text/55">
            No skills available.
          </p>
        ) : (
          rows.map((row) => (
            <Link
              key={row.key}
              to={row.to}
              className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3 text-sm transition hover:text-light-accent-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-accent-blue"
            >
              <span className="min-w-0 leading-5 text-light-text transition group-hover:text-light-accent-blue">
                {row.title}
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg border border-light-accent-blue/25 bg-primary-blue/20 px-2 py-1 text-xs font-bold text-light-accent-blue transition group-hover:border-light-accent-blue/50 group-hover:bg-primary-blue/35 group-hover:text-light-text">
                {row.level}
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </span>
            </Link>
          ))
        )}
      </div>
    </section>
  );
}
