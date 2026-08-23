import React, { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import {
  fetchCareers,
  fetchEnablingSkills,
  fetchFunctionalSkills,
  type Career,
  type EnablingSkill,
  type FunctionalSkill,
} from "../../../services/api/api";
import { levelOrder } from "../../careers/data/careerData";
import { useCareerStore } from "../../../store/careers/careerStore";
import { useSkillsStore } from "../../../store/skills/skillsStore";

export default function SkillMapPage() {
  const navigate = useNavigate();
  const [isMatrixScrolled, setIsMatrixScrolled] = useState(false);
  const stickyHeaderShadowClass = isMatrixScrolled
    ? "shadow-[0_10px_24px_rgba(1,12,52,0.55)]"
    : "shadow-[0_3px_8px_rgba(1,12,52,0.18)]";
  const stickyHeaderBackdropShadowClass = isMatrixScrolled
    ? "shadow-[0_12px_26px_rgba(1,12,52,0.6)]"
    : "shadow-[0_3px_8px_rgba(1,12,52,0.16)]";
  const headerCellClass = `min-w-0 rounded-lg border border-light-accent-blue/40 border-b-light-accent-blue/60 bg-[#254FA3] px-2 text-center text-xs font-bold text-light-text transition duration-200 hover:border-light-accent-blue/70 hover:bg-primary-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-accent-blue ${stickyHeaderShadowClass}`;
  const dropdownPanelClass =
    "absolute left-0 top-full z-50 mt-2 w-full overflow-hidden rounded-2xl border border-light-text/20 bg-[#071854] text-light-text shadow-2xl";
  const dropdownOptionClass =
    "w-full bg-[#071854] px-4 py-3 text-left text-sm font-medium text-light-text transition hover:bg-[#0B2998]";
  const inactiveControlClass =
    "rounded-lg px-4 py-2 text-sm font-semibold text-light-text/65 transition hover:bg-light-text/5 hover:text-light-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-accent-blue";
  const activeControlClass =
    "rounded-lg bg-primary-blue px-4 py-2 text-sm font-semibold text-light-text shadow-[0_8px_22px_rgba(25,82,215,0.3)] transition hover:bg-accent-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-accent-blue";
  const skillNameCellClass =
    "flex min-w-0 items-center justify-center rounded-lg border border-light-text/15 bg-[#374571] p-3 text-center text-xs font-semibold leading-5 text-light-text shadow-[0_8px_20px_rgba(1,12,52,0.42)] transition hover:border-light-accent-blue/60 hover:bg-[#254FA3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-accent-blue";
  const skillLevelCellClass =
    "flex min-w-0 items-center justify-center rounded-lg border border-light-accent-blue/45 bg-primary-blue/85 p-3 text-center text-base font-bold text-light-text shadow-[0_8px_22px_rgba(25,82,215,0.22)] transition hover:border-light-accent-blue hover:bg-primary-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-accent-blue";
  const unavailableCellClass =
    "flex min-w-0 items-center justify-center rounded-lg border border-light-text/[0.06] bg-[#02081f]/75 p-3 text-center text-xs font-medium text-light-text/20";
  const [careers, setCareers] = useState<Career[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [openDropdown, setOpenDropdown] = useState<number | null>(null);
  const [functionalSkillDefs, setFunctionalSkillDefs] = useState<
    FunctionalSkill[]
  >([]);
  const [enablingSkillDefs, setEnablingSkillDefs] = useState<EnablingSkill[]>(
    [],
  );
  const [skillSearch, setSkillSearch] = useState<string>("");
  const {
    activeTab: skillTypeFilter,
    setActiveTab: setSkillTypeFilter,
    skillMapSort,
    setSkillMapSort,
  } = useSkillsStore();
  const { selectedPathIdx, setSelectedPathIdx } = useCareerStore();

  useEffect(() => {
    async function loadCareers() {
      setLoading(true);
      setError(null);
      try {
        const [careersData, functionalData, enablingData] = await Promise.all([
          fetchCareers(),
          fetchFunctionalSkills(),
          fetchEnablingSkills(),
        ]);
        setCareers(careersData || []);
        setFunctionalSkillDefs(functionalData || []);
        setEnablingSkillDefs(enablingData || []);
      } catch (err) {
        setError("Failed to load careers data.");
        setCareers([]);
        setFunctionalSkillDefs([]);
        setEnablingSkillDefs([]);
      } finally {
        setLoading(false);
      }
    }

    loadCareers();
  }, []);

  useEffect(() => {
    if (!toastMessage) return;

    const timeoutId = window.setTimeout(() => {
      setToastMessage(null);
    }, 2500);

    return () => window.clearTimeout(timeoutId);
  }, [toastMessage]);

  const careersByPath: Record<string, Career[]> = {};
  const careerPathOrder: string[] = [];

  careers.forEach((career) => {
    const paths = Array.isArray(career.careerPath)
      ? career.careerPath
      : [career.careerPath];

    paths.forEach((pathKey) => {
      if (!pathKey) return;
      if (!careersByPath[pathKey]) {
        careersByPath[pathKey] = [];
        careerPathOrder.push(pathKey);
      }
      careersByPath[pathKey].push(career);
    });
  });

  Object.keys(careersByPath).forEach((path) => {
    careersByPath[path].sort((a, b) => {
      const levelA = levelOrder[a.careerLevel] ?? 0;
      const levelB = levelOrder[b.careerLevel] ?? 0;
      return levelA - levelB;
    });
  });

  const allCareersFlat: Array<Career & { pathKey: string }> = [];
  careerPathOrder.forEach((pathKey) => {
    careersByPath[pathKey].forEach((career) => {
      allCareersFlat.push({ ...career, pathKey });
    });
  });

  const selectedPath =
    selectedPathIdx !== null ? careerPathOrder[selectedPathIdx] : null;
  const filteredCareersFlat = selectedPath
    ? allCareersFlat.filter((career) => career.pathKey === selectedPath)
    : allCareersFlat;

  const allFunctionalSkills = new Map<
    string,
    { id: string; name: string; count: number }
  >();
  const allEnablingSkills = new Map<
    string,
    { id: string; name: string; count: number }
  >();

  careers.forEach((career) => {
    career.functionalSkillsandCompetencies?.forEach((skill) => {
      if (!allFunctionalSkills.has(skill.functionalSkillId)) {
        allFunctionalSkills.set(skill.functionalSkillId, {
          id: skill.functionalSkillId,
          name: skill.title,
          count: 0,
        });
      }
      const existing = allFunctionalSkills.get(skill.functionalSkillId)!;
      existing.count += 1;
    });

    career.enablingSkillsandCompetencies?.forEach((skill) => {
      if (!allEnablingSkills.has(skill.enablingSkillId)) {
        allEnablingSkills.set(skill.enablingSkillId, {
          id: skill.enablingSkillId,
          name: skill.title,
          count: 0,
        });
      }
      const existing = allEnablingSkills.get(skill.enablingSkillId)!;
      existing.count += 1;
    });
  });

  const functionalSkillsArray = Array.from(allFunctionalSkills.values())
    .filter(
      (skill) =>
        skill.name.toLowerCase().includes(skillSearch.toLowerCase()) ||
        skill.id.toLowerCase().includes(skillSearch.toLowerCase()),
    )
    .sort((a, b) =>
      skillMapSort === "alphabetical"
        ? a.name.localeCompare(b.name)
        : b.count - a.count,
    );

  const enablingSkillsArray = Array.from(allEnablingSkills.values())
    .filter(
      (skill) =>
        skill.name.toLowerCase().includes(skillSearch.toLowerCase()) ||
        skill.id.toLowerCase().includes(skillSearch.toLowerCase()),
    )
    .sort((a, b) =>
      skillMapSort === "alphabetical"
        ? a.name.localeCompare(b.name)
        : b.count - a.count,
    );

  const allSkills =
    skillTypeFilter === "functional"
      ? functionalSkillsArray
      : enablingSkillsArray;

  const { pathHeaders } = useMemo(() => {
    const headers: Array<{ pathKey: string; pathName: string; span: number }> =
      [];

    careerPathOrder.forEach((pathKey) => {
      const careersInPath = careersByPath[pathKey] || [];
      if (careersInPath.length === 0) return;

      const pathName = pathKey
        .split("_")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");

      headers.push({ pathKey, pathName, span: careersInPath.length });
    });

    return { pathHeaders: headers };
  }, [careersByPath, careerPathOrder]);

  const proficiencyLevelsBySkill = useMemo(() => {
    const map = new Map<string, { levelId: string; level: string }[]>();
    const source =
      skillTypeFilter === "functional"
        ? functionalSkillDefs
        : enablingSkillDefs;

    source.forEach((skill) => {
      const levels = (skill.proficiencyLevels || []).map((level) => ({
        levelId: level.proficiencyLevelId,
        level: level.level,
      }));

      if ("functionalSkillId" in skill) {
        map.set(skill.functionalSkillId, levels);
      } else {
        map.set(skill.enablingSkillId, levels);
      }
    });

    return map;
  }, [skillTypeFilter, functionalSkillDefs, enablingSkillDefs]);

  const legendLevels = useMemo(() => {
    const source =
      skillTypeFilter === "functional"
        ? functionalSkillDefs
        : enablingSkillDefs;
    const seen = new Set<string>();
    const levels: string[] = [];

    source.forEach((skill) => {
      (skill.proficiencyLevels || []).forEach((level) => {
        if (level.level && level.level !== "0" && !seen.has(level.level)) {
          seen.add(level.level);
          levels.push(level.level);
        }
      });
    });

    return levels;
  }, [skillTypeFilter, functionalSkillDefs, enablingSkillDefs]);

  const resolveProficiencyLevel = (
    skillId: string,
    rawLevel: string | undefined,
  ): string => {
    if (!rawLevel) return "N/A";

    const levels = proficiencyLevelsBySkill.get(skillId);
    if (!levels || levels.length === 0) return rawLevel;

    const match = levels.find(
      (level) => level.levelId === rawLevel || level.level === rawLevel,
    );
    return match?.level || rawLevel;
  };

  const getSkillLevel = (
    career: Career,
    skillId: string,
    skillType: "functional" | "enabling",
  ): string => {
    if (skillType === "functional") {
      const skill = career.functionalSkillsandCompetencies?.find(
        (entry) => entry.functionalSkillId === skillId,
      );
      if (skill) return skill.proficiencyLevel || "N/A";
    } else {
      const skill = career.enablingSkillsandCompetencies?.find(
        (entry) => entry.enablingSkillId === skillId,
      );
      if (skill) return skill.proficiencyLevel || "N/A";
    }
    return "N/A";
  };

  const getResolvedSkillLevel = (
    career: Career,
    skillId: string,
    skillType: "functional" | "enabling",
  ): string => {
    const rawLevel = getSkillLevel(career, skillId, skillType);
    return resolveProficiencyLevel(skillId, rawLevel);
  };

  const handleProficiencyLegendClick = (level: string) => {
    if (skillTypeFilter === "enabling") {
      setToastMessage("Skill Proficiency Descriptors does not exist");
      return;
    }

    navigate(
      `/FSCProficiencyLevelDescriptions?level=${encodeURIComponent(level)}`,
    );
  };

  return (
    <div>
      {toastMessage && (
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
      )}

      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="section-label">Career skills matrix</p>
          <h2 className="section-title mt-2">Skills Map</h2>
          <p className="body-copy mt-2">
            Explore functional and enabling skills required for different career
            paths
          </p>
        </div>
        <button onClick={() => navigate(-1)} className="back-button">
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
          Back
        </button>
      </div>

      <div className="page-panel-strong p-3 sm:p-5">
        {error && <div className="mb-4 text-red-200">{error}</div>}

        {!loading && (
          <div className="mb-4 rounded-xl border border-light-text/10 bg-deep-bg/48 p-3 sm:p-4">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
              <div className="min-w-0 flex-1">
                <div className="mb-2 text-sm font-semibold text-light-text">
                  Skill type
                </div>
                <div
                  className="grid grid-cols-2 rounded-xl border border-light-text/10 bg-deep-bg/70 p-1"
                  role="tablist"
                  aria-label="Skill type"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={skillTypeFilter === "functional"}
                    onClick={() => setSkillTypeFilter("functional")}
                    className={
                      skillTypeFilter === "functional"
                        ? activeControlClass
                        : inactiveControlClass
                    }
                  >
                    Functional Skills
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={skillTypeFilter === "enabling"}
                    onClick={() => setSkillTypeFilter("enabling")}
                    className={
                      skillTypeFilter === "enabling"
                        ? activeControlClass
                        : inactiveControlClass
                    }
                  >
                    Enabling Skills
                  </button>
                </div>
              </div>
              <div className="min-w-0 flex-1">
                <div className="mb-2 text-sm font-semibold text-light-text">
                  Sort skills
                </div>
                <div className="grid grid-cols-2 rounded-xl border border-light-text/10 bg-deep-bg/70 p-1">
                  <button
                    onClick={() => setSkillMapSort("alphabetical")}
                    className={
                      skillMapSort === "alphabetical"
                        ? activeControlClass
                        : inactiveControlClass
                    }
                  >
                    Alphabetical
                  </button>
                  <button
                    onClick={() => setSkillMapSort("by-usage")}
                    className={
                      skillMapSort === "by-usage"
                        ? activeControlClass
                        : inactiveControlClass
                    }
                  >
                    By Usage
                  </button>
                </div>
              </div>
              <label className="min-w-0 flex-1">
                <span className="mb-2 block text-sm font-semibold text-light-text">
                  Search
                </span>
                <span className="flex min-h-11 items-center gap-2 rounded-xl border border-light-text/15 bg-deep-bg/70 px-3 transition focus-within:border-light-accent-blue focus-within:ring-2 focus-within:ring-light-accent-blue/25">
                  <Search
                    className="h-4 w-4 shrink-0 text-light-text/45"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    placeholder="Search skills..."
                    value={skillSearch}
                    onChange={(event) => setSkillSearch(event.target.value)}
                    className="min-w-0 flex-1 bg-transparent py-2 text-sm text-light-text outline-none placeholder:text-light-text/40"
                  />
                </span>
              </label>
            </div>

            <div className="mt-4 border-t border-light-text/10 pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-semibold text-light-text">
                    Proficiency levels
                  </div>
                  <p className="mt-0.5 text-xs text-light-text/55">
                    Select a level to open its reference description.
                  </p>
                </div>
                {legendLevels.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {legendLevels.map((level) => (
                      <button
                        key={level}
                        type="button"
                        onClick={() => handleProficiencyLegendClick(level)}
                        className="inline-flex min-h-9 min-w-11 items-center justify-center rounded-lg border border-light-accent-blue/25 bg-primary-blue/25 px-3 text-sm font-bold text-light-text transition hover:border-light-accent-blue hover:bg-primary-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-accent-blue"
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="text-sm text-light-text/55">
                    No proficiency levels available.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {loading ? (
          <div className="text-light-text/70">Loading careers data...</div>
        ) : (
          <div
            className="scrollbar-clip max-h-[72vh] overflow-auto rounded-xl border border-light-text/10 bg-deep-bg p-2"
            onScroll={(event) =>
              setIsMatrixScrolled(event.currentTarget.scrollTop > 1)
            }
          >
            {selectedPath && (
              <div
                aria-hidden="true"
                className="pointer-events-none sticky top-0 z-[35] h-0"
              >
                <div className="absolute -left-2 -top-2 h-[104px] w-[calc(100%+1rem)] rounded-t-xl bg-deep-bg" />
              </div>
            )}
            <div
              className="relative grid w-full min-w-0 gap-2"
              style={{
                gridTemplateColumns: `minmax(145px, 1.25fr) repeat(${filteredCareersFlat.length}, minmax(0, 1fr))`,
                gridAutoRows: "minmax(88px, auto)",
              }}
            >
              {selectedPath && (
                <div
                  aria-hidden="true"
                  className={`pointer-events-none sticky top-0 z-[35] self-stretch rounded-lg border-b border-light-accent-blue/25 bg-[#071854] transition-shadow duration-200 ${stickyHeaderBackdropShadowClass}`}
                  style={{
                    gridColumn: "1 / -1",
                    gridRow: "1 / span 2",
                  }}
                />
              )}

              {selectedPath && (
                <div
                  key="skill-type-filter"
                  className={`sticky left-0 top-[96px] z-[60] isolate rounded-lg bg-[#254FA3] transition-shadow duration-200 ${stickyHeaderShadowClass}`}
                  style={{
                    gridColumn: 1,
                    gridRow: 2,
                  }}
                >
                  <button
                    onClick={() =>
                      setOpenDropdown(openDropdown === 1 ? null : 1)
                    }
                    className={`flex h-full w-full items-center justify-center rounded-lg px-2 text-center text-sm font-medium text-light-text ${headerCellClass}`}
                  >
                    {skillTypeFilter === "functional"
                      ? "Functional"
                      : "Enabling"}
                    <span className="ml-2 text-sm">
                      <svg
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={3}
                        stroke="currentColor"
                        className="size-4"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="m19.5 8.25-7.5 7.5-7.5-7.5"
                        />
                      </svg>
                    </span>
                  </button>
                  {openDropdown === 1 && (
                    <div className={dropdownPanelClass}>
                      <button
                        onClick={() => {
                          setSkillTypeFilter("functional");
                          setOpenDropdown(null);
                        }}
                        className={`w-full px-4 py-3 text-left text-sm font-medium transition ${
                          skillTypeFilter === "functional"
                            ? "bg-primary-blue text-light-text"
                            : dropdownOptionClass
                        }`}
                      >
                        Functional Skills
                      </button>
                      <button
                        onClick={() => {
                          setSkillTypeFilter("enabling");
                          setOpenDropdown(null);
                        }}
                        className={`w-full px-4 py-3 text-left text-sm font-medium transition ${
                          skillTypeFilter === "enabling"
                            ? "bg-primary-blue text-light-text"
                            : dropdownOptionClass
                        }`}
                      >
                        Enabling Skills
                      </button>
                    </div>
                  )}
                </div>
              )}

              {selectedPath && (
                <div
                  key="path-dropdown"
                  className={`sticky top-0 z-50 isolate rounded-lg bg-[#254FA3] transition-shadow duration-200 ${stickyHeaderShadowClass}`}
                  style={{
                    gridColumn: "1 / -1",
                    gridRow: 1,
                  }}
                >
                  <button
                    onClick={() =>
                      setOpenDropdown(openDropdown === 0 ? null : 0)
                    }
                    className={`flex h-full w-full items-center justify-center rounded-lg px-4 text-center text-sm font-bold text-light-text ${headerCellClass}`}
                  >
                    {pathHeaders[selectedPathIdx || 0]?.pathName}

                    <span className="ml-2 text-xs">
                      <svg
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={3}
                        stroke="currentColor"
                        className="size-4"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="m19.5 8.25-7.5 7.5-7.5-7.5"
                        />
                      </svg>
                    </span>
                  </button>
                  {openDropdown === 0 && (
                    <div className={dropdownPanelClass}>
                      {pathHeaders.map((header, idx) => (
                        <button
                          key={header.pathKey}
                          onClick={() => {
                            setSelectedPathIdx(idx);
                            setOpenDropdown(null);
                          }}
                          className={`w-full px-4 py-3 text-left text-sm font-medium transition ${
                            idx === selectedPathIdx
                              ? "bg-primary-blue text-light-text"
                              : dropdownOptionClass
                          }`}
                        >
                          {header.pathName}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {filteredCareersFlat.map((career, idx) => (
                <Link
                  key={`header-${career._id}`}
                  to={`/careers?careerId=${career.careerId}`}
                  className={`sticky top-[96px] z-40 flex cursor-pointer items-center justify-center break-words p-2 text-center text-[11px] leading-4 text-light-text [overflow-wrap:anywhere] ${headerCellClass}`}
                  style={{
                    gridColumn: idx + 2,
                    gridRow: 2,
                  }}
                >
                  {career.careerTitle}
                </Link>
              ))}

              {allSkills.length > 0 ? (
                allSkills.map((skill, skillIdx) => (
                  <React.Fragment key={skill.id}>
                    <Link
                      to={
                        skillTypeFilter === "functional"
                          ? `/functional-skills?skillId=${encodeURIComponent(skill.id)}`
                          : `/enabling-skills?skillId=${encodeURIComponent(skill.id)}`
                      }
                      className={`sticky left-0 z-30 break-words [overflow-wrap:anywhere] ${skillNameCellClass}`}
                      style={{
                        gridColumn: 1,
                        gridRow: skillIdx + 3,
                      }}
                    >
                      {skill.name}
                    </Link>

                    {filteredCareersFlat.map((career, careerIdx) => {
                      const skillType = functionalSkillsArray.find(
                        (entry) => entry.id === skill.id,
                      )
                        ? "functional"
                        : "enabling";
                      const level = getResolvedSkillLevel(
                        career,
                        skill.id,
                        skillType,
                      );
                      const isNA = level === "N/A";
                      const detailPath =
                        skillType === "functional"
                          ? "/functional-skills"
                          : "/enabling-skills";

                      return isNA ? (
                        <div
                          key={`${skill.id}-${career._id}`}
                          className={unavailableCellClass}
                          style={{
                            gridColumn: careerIdx + 2,
                            gridRow: skillIdx + 3,
                          }}
                        >
                          -
                        </div>
                      ) : (
                        <Link
                          key={`${skill.id}-${career._id}`}
                          to={`${detailPath}?skillId=${encodeURIComponent(skill.id)}`}
                          className={skillLevelCellClass}
                          style={{
                            gridColumn: careerIdx + 2,
                            gridRow: skillIdx + 3,
                          }}
                        >
                          {level}
                        </Link>
                      );
                    })}
                  </React.Fragment>
                ))
              ) : (
                <div className="col-span-full py-4 text-light-text/70">
                  No skills data available.
                </div>
              )}
            </div>
          </div>
        )}

        <div className="mt-2 pt-1 text-right text-xs text-light-text/70">
          <p>
            Data source:
            <a
              href="https://bit.ly/psf-aai?r=qr"
              target="_blank"
              rel="noopener noreferrer"
              className="ml-1 underline text-light-accent-blue transition hover:text-soft-lavender-blue"
            >
              Philippine Skills Framework - AI Initiative (PSF-AAI)
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
