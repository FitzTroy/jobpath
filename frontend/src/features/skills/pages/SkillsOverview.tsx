import React, { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, X } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  fetchEnablingSkillSummaries,
  fetchFunctionalSkillSummaries,
  type EnablingSkillSummary,
  type FunctionalSkillSummary,
} from "../../../services/api/api";
import { useSkillsStore } from "../../../store/skills/skillsStore";

type ProficiencyLevel = {
  proficiencyLevelId: string;
  level: string;
};

type SkillRow = {
  code: string;
  skill: string;
  category: string;
  relatedCategory: string;
  description: string;
  proficiencyLevels: ProficiencyLevel[];
};

const emptyRows: SkillRow[] = [];

export default function SkillsOverview() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const activeTab = useSkillsStore((state) => state.activeTab);
  const sortKey = useSkillsStore((state) => state.sortKey);
  const sortDir = useSkillsStore((state) => state.sortDir);
  const setActiveTab = useSkillsStore((state) => state.setActiveTab);
  const handleSort = useSkillsStore((state) => state.handleSort);
  const [rows, setRows] = useState<SkillRow[]>(emptyRows);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [hoveredRowCode, setHoveredRowCode] = useState<string | null>(null);
  const [scrollTick, setScrollTick] = useState(0);
  const tableScrollRef = useRef<HTMLDivElement | null>(null);
  const tableHeaderRef = useRef<HTMLTableSectionElement | null>(null);
  const rowRefs = useRef<Record<string, HTMLTableRowElement | null>>({});
  const categoryCellRefs = useRef<Record<string, HTMLTableCellElement | null>>(
    {},
  );
  const categoryLabelRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const detailPath =
    activeTab === "functional" ? "/functional-skills" : "/enabling-skills";

  useEffect(() => {
    const requestedTab = searchParams.get("tab");

    if (
      (requestedTab === "functional" || requestedTab === "enabling") &&
      requestedTab !== activeTab
    ) {
      setActiveTab(requestedTab);
    }
  }, [activeTab, searchParams, setActiveTab]);

  useEffect(() => {
    let cancelled = false;

    async function loadSkills() {
      setLoading(true);
      setError(null);
      try {
        if (activeTab === "functional") {
          const data = await fetchFunctionalSkillSummaries();
          const list = Array.isArray(data) ? data : [];
          if (!Array.isArray(data)) {
            setError("Functional skills response was not an array.");
          }
          if (!cancelled) {
            setRows(
              list.map((item: FunctionalSkillSummary) => ({
                code: item.functionalSkillId,
                skill: item.title,
                category: item.category,
                relatedCategory: item.relatedCategory,
                description: item.description,
                proficiencyLevels: item.proficiencyLevels,
              })),
            );
          }
        } else {
          const data = await fetchEnablingSkillSummaries();
          const list = Array.isArray(data) ? data : [];
          if (!Array.isArray(data)) {
            setError("Enabling skills response was not an array.");
          }
          if (!cancelled) {
            setRows(
              list.map((item: EnablingSkillSummary) => ({
                code: item.enablingSkillId,
                skill: item.title,
                category: item.category,
                relatedCategory: item.relatedCategory,
                description: item.description,
                proficiencyLevels: item.proficiencyLevels,
              })),
            );
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError("Failed to load skills.");
          setRows(emptyRows);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadSkills();
    return () => {
      cancelled = true;
    };
  }, [activeTab]);

  useEffect(() => {
    const handleViewportChange = () => {
      setScrollTick((value) => value + 1);
    };

    window.addEventListener("resize", handleViewportChange);

    return () => {
      window.removeEventListener("resize", handleViewportChange);
    };
  }, []);

  useEffect(() => {
    if (!toastMessage) return;

    const timeoutId = window.setTimeout(() => {
      setToastMessage(null);
    }, 2500);

    return () => window.clearTimeout(timeoutId);
  }, [toastMessage]);

  const sortedRows = useMemo(() => {
    const copy = [...rows];
    copy.sort((a, b) => {
      const categoryResult = a.category.localeCompare(b.category);
      if (categoryResult !== 0) return categoryResult;

      const left = a[sortKey] ?? "";
      const right = b[sortKey] ?? "";
      const result = left.localeCompare(right);
      return sortDir === "asc" ? result : -result;
    });
    return copy;
  }, [rows, sortDir, sortKey]);

  const groupedRows = useMemo(() => {
    return sortedRows.map((row, index) => {
      const previousRow = sortedRows[index - 1];
      const showCategory =
        !previousRow || previousRow.category !== row.category;

      let rowSpan = 0;
      if (showCategory) {
        rowSpan = 1;
        for (let cursor = index + 1; cursor < sortedRows.length; cursor += 1) {
          if (sortedRows[cursor].category !== row.category) break;
          rowSpan += 1;
        }
      }

      return {
        ...row,
        showCategory,
        rowSpan,
      };
    });
  }, [sortedRows]);

  const categoryStyleByName = useMemo(() => {
    const styles = new Map<string, string>();
    let categoryIndex = 0;

    groupedRows.forEach((row) => {
      if (!row.showCategory || styles.has(row.category)) return;

      styles.set(
        row.category,
        categoryIndex % 2 === 0
          ? "bg-light-accent-blue/14 text-light-text"
          : "bg-accent-blue/28 text-light-text",
      );
      categoryIndex += 1;
    });

    return styles;
  }, [groupedRows]);

  const firstRowCodeByCategory = useMemo(() => {
    const map = new Map<string, string>();

    groupedRows.forEach((row) => {
      if (row.showCategory) {
        map.set(row.category, row.code);
      }
    });

    return map;
  }, [groupedRows]);

  const getCategoryLabelStyle = (category: string): React.CSSProperties => {
    void scrollTick;

    const cellElement = categoryCellRefs.current[category];
    const labelElement = categoryLabelRefs.current[category];
    const scrollContainer = tableScrollRef.current;
    const groupRow = groupedRows.find(
      (row) => row.showCategory && row.category === category,
    );
    const isSingleRowCategory = !groupRow || groupRow.rowSpan <= 1;

    if (isSingleRowCategory) {
      return {
        top: "50%",
        transform: "translateY(-50%)",
      };
    }

    if (!cellElement || !labelElement || !scrollContainer) {
      return {
        top: "1rem",
        transform: "none",
      };
    }

    const cellRect = cellElement.getBoundingClientRect();
    const containerRect = scrollContainer.getBoundingClientRect();
    const headerHeight =
      tableHeaderRef.current?.getBoundingClientRect().height ?? 0;
    const labelHeight = labelElement.getBoundingClientRect().height || 24;
    const visibleTop = containerRect.top + headerHeight;
    const visibleBottom = containerRect.bottom;
    const stickyTop =
      visibleTop + Math.max((visibleBottom - visibleTop - labelHeight) / 2, 0);
    const padding = 16;
    const firstRowCode = firstRowCodeByCategory.get(category);
    const firstRowElement = firstRowCode ? rowRefs.current[firstRowCode] : null;
    const groupRows = sortedRows.filter((row) => row.category === category);
    const lastRowCode = groupRows[groupRows.length - 1]?.code;
    const lastRowElement = lastRowCode ? rowRefs.current[lastRowCode] : null;

    const hoveredRow = hoveredRowCode
      ? sortedRows.find((row) => row.code === hoveredRowCode)
      : null;

    if (hoveredRow && hoveredRow.category === category) {
      const rowElement = rowRefs.current[hoveredRowCode!];

      if (rowElement) {
        const rowRect = rowElement.getBoundingClientRect();
        const hoveredCenter = rowRect.top - cellRect.top + rowRect.height / 2;
        const firstRowRect = firstRowElement?.getBoundingClientRect();
        const lastRowRect = lastRowElement?.getBoundingClientRect();
        const minCenter = firstRowRect
          ? firstRowRect.top - cellRect.top + firstRowRect.height / 2
          : padding + labelHeight / 2;
        const maxCenter = lastRowRect
          ? lastRowRect.top - cellRect.top + lastRowRect.height / 2
          : cellRect.height - padding - labelHeight / 2;

        return {
          top: `${Math.min(Math.max(hoveredCenter, minCenter), maxCenter)}px`,
          transform: "translateY(-50%)",
        };
      }
    }

    const firstRowRect = firstRowElement?.getBoundingClientRect();
    const lastRowRect = lastRowElement?.getBoundingClientRect();
    const defaultTop = firstRowRect
      ? firstRowRect.top -
        cellRect.top +
        firstRowRect.height / 2 -
        labelHeight / 2
      : padding;
    const groupFullyVisible =
      !!firstRowRect &&
      !!lastRowRect &&
      firstRowRect.top >= visibleTop &&
      lastRowRect.bottom <= visibleBottom;

    if (groupFullyVisible) {
      return {
        top: `${defaultTop}px`,
        transform: "none",
      };
    }

    const stickyPosition = stickyTop - cellRect.top;
    const minTop = firstRowRect
      ? firstRowRect.top -
        cellRect.top +
        firstRowRect.height / 2 -
        labelHeight / 2
      : padding;
    const maxTop = lastRowRect
      ? lastRowRect.top -
        cellRect.top +
        lastRowRect.height / 2 -
        labelHeight / 2
      : cellRect.height - padding - labelHeight;
    const resolvedTop = Math.min(
      Math.max(Math.max(defaultTop, stickyPosition), minTop),
      maxTop,
    );

    return {
      top: `${resolvedTop}px`,
      transform: "none",
    };
  };

  const allProficiencyLevels = useMemo(() => {
    const levels = new Map<string, number>();
    sortedRows.forEach((row) => {
      row.proficiencyLevels?.forEach((level) => {
        if (!levels.has(level.level)) {
          levels.set(level.level, levels.size);
        }
      });
    });
    return Array.from(levels.entries())
      .sort((a, b) => a[1] - b[1])
      .map(([level]) => level);
  }, [sortedRows]);

  const handleProficiencyHeaderClick = (level: string) => {
    if (activeTab === "enabling") {
      setToastMessage("Skill Proficiency Descriptors does not exist");
      return;
    }

    navigate(
      `/FSCProficiencyLevelDescriptions?level=${encodeURIComponent(level.replace(/^Level\s+/, ""))}`,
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
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="section-label">Skills reference</p>
          <h2 className="section-title mt-2">Skills Overview</h2>
          <p className="body-copy mt-2">
            Explore functional and enabling skills with their proficiency levels
          </p>
        </div>
        <button onClick={() => navigate(-1)} className="back-button">
          <ArrowLeft aria-hidden="true" />
          Back
        </button>
      </div>

      <div className="page-panel mb-4 p-2">
        <div
          className="grid w-full grid-cols-2 rounded-xl border border-[#14275F] bg-deep-bg/70 p-1"
          role="tablist"
          aria-label="Skill type"
        >
          <button
            type="button"
            onClick={() => setActiveTab("functional")}
            role="tab"
            aria-selected={activeTab === "functional"}
            className={`rounded-lg px-4 py-2.5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-accent-blue ${
              activeTab === "functional"
                ? "bg-primary-blue text-light-text shadow-[0_8px_22px_rgba(25,82,215,0.32)]"
                : "text-light-text/70 hover:bg-light-text/5 hover:text-light-text"
            }`}
          >
            Functional Skills
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("enabling")}
            role="tab"
            aria-selected={activeTab === "enabling"}
            className={`rounded-lg px-4 py-2.5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-accent-blue ${
              activeTab === "enabling"
                ? "bg-primary-blue text-light-text shadow-[0_8px_22px_rgba(25,82,215,0.32)]"
                : "text-light-text/70 hover:bg-light-text/5 hover:text-light-text"
            }`}
          >
            Enabling Skills
          </button>
        </div>
      </div>

      <div className="page-panel-strong p-3 text-light-text sm:p-5">
        {error ? <div className="mb-4 text-red-200">{error}</div> : null}
        {loading ? (
          <div className="px-3 py-3 text-light-text/70">Loading skills...</div>
        ) : groupedRows.length === 0 ? (
          <div className="px-3 py-3 text-light-text/70">
            No skills available.
          </div>
        ) : (
          <div
            ref={tableScrollRef}
            onScroll={() => setScrollTick((value) => value + 1)}
            className="dense-scroll-shell max-h-[72vh]"
          >
            <table className="w-full table-fixed border-separate border-spacing-0 text-sm">
              <colgroup>
                <col style={{ width: "16%" }} />
                <col style={{ width: "18%" }} />
                <col style={{ width: "32%" }} />
                {allProficiencyLevels.map((level) => (
                  <col
                    key={`column-${level}`}
                    style={{
                      width: `${34 / Math.max(allProficiencyLevels.length, 1)}%`,
                    }}
                  />
                ))}
              </colgroup>
              <thead ref={tableHeaderRef} className="dense-table-header">
                <tr className="dense-table-heading-row">
                  <th
                    rowSpan={2}
                    className="border-b border-r border-[#14275F] text-left text-sm font-bold"
                  >
                    <button
                      type="button"
                      onClick={() => handleSort("category")}
                      className="inline-flex w-full items-center gap-2 px-3 py-4 transition hover:bg-light-text/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-light-accent-blue"
                    >
                      Category
                      <span className="text-xs opacity-80">
                        {sortKey === "category"
                          ? sortDir === "asc"
                            ? "^"
                            : "v"
                          : "<>"}
                      </span>
                    </button>
                  </th>
                  <th
                    rowSpan={2}
                    className="border-b border-r border-[#14275F] px-3 py-4 text-left text-sm font-bold"
                  >
                    <button
                      type="button"
                      onClick={() => handleSort("skill")}
                      className="inline-flex items-center gap-2 rounded-md transition hover:text-light-accent-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-accent-blue"
                    >
                      Title
                      <span className="text-xs opacity-80">
                        {sortKey === "skill"
                          ? sortDir === "asc"
                            ? "^"
                            : "v"
                          : "<>"}
                      </span>
                    </button>
                  </th>
                  <th
                    rowSpan={2}
                    className="border-b border-r border-[#14275F] px-3 py-4 text-left text-sm font-bold"
                  >
                    Description
                  </th>
                  <th
                    colSpan={allProficiencyLevels.length}
                    className="border-b border-[#14275F] bg-[#17316F] px-5 py-3 text-center text-xs font-bold uppercase tracking-[0.14em] text-light-text/90"
                  >
                    Proficiency Levels
                  </th>
                </tr>
                <tr className="dense-table-support-row">
                  {allProficiencyLevels.map((level) => (
                    <th
                      key={level}
                      className="border-b border-l border-[#14275F] px-1.5 py-3 text-center text-[11px] font-bold text-light-text"
                    >
                      <button
                        type="button"
                        onClick={() => handleProficiencyHeaderClick(level)}
                        className="inline-flex min-h-8 w-full min-w-0 items-center justify-center break-words rounded-lg border border-[#14275F] bg-light-text/5 px-1.5 leading-4 transition hover:border-light-accent-blue/55 hover:bg-primary-blue/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-accent-blue"
                      >
                        {activeTab === "functional"
                          ? level.startsWith("Level ")
                            ? level
                            : `Level ${level}`
                          : level}
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {groupedRows.map((row, rowIdx) => (
                  <tr
                    key={row.code}
                    ref={(element) => {
                      rowRefs.current[row.code] = element;
                    }}
                    className={`transition ${
                      hoveredRowCode === row.code
                        ? "bg-primary-blue/22"
                        : rowIdx % 2 === 0
                          ? "bg-light-text/[0.045]"
                          : "bg-deep-bg/20"
                    }`}
                    onMouseEnter={() => setHoveredRowCode(row.code)}
                    onMouseLeave={() => setHoveredRowCode(null)}
                  >
                    {row.showCategory ? (
                      <td
                        rowSpan={row.rowSpan}
                        ref={(element) => {
                          categoryCellRefs.current[row.category] = element;
                        }}
                        className={`relative border-b border-r border-[#14275F] px-3 py-5 ${
                          categoryStyleByName.get(row.category) ??
                          "bg-light-accent-blue/14 text-light-text"
                        }`}
                      >
                        <div
                          ref={(element) => {
                            categoryLabelRefs.current[row.category] = element;
                          }}
                          className="left-3 right-3 break-words font-semibold leading-6 text-light-text transition-all duration-150 [overflow-wrap:anywhere]"
                          style={{
                            ...getCategoryLabelStyle(row.category),
                            position: "absolute",
                          }}
                        >
                          {row.category}
                        </div>
                      </td>
                    ) : null}
                    <td className="break-words border-b border-r border-[#14275F] px-3 py-5 align-top [overflow-wrap:anywhere]">
                      <Link
                        to={`${detailPath}?skillId=${encodeURIComponent(row.code)}`}
                        className="font-semibold leading-6 text-light-text transition hover:text-light-accent-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-accent-blue"
                      >
                        {row.skill}
                      </Link>
                    </td>
                    <td className="break-words border-b border-r border-[#14275F] px-3 py-5 align-top leading-7 text-light-text/78 [overflow-wrap:anywhere]">
                      {row.description}
                    </td>
                    {allProficiencyLevels.map((level) => {
                      const profLevel = row.proficiencyLevels?.find(
                        (entry) => entry.level === level,
                      );
                      return (
                        <ProficiencyCell
                          key={`${row.code}-${level}`}
                          rowCode={row.code}
                          proficiencyLevel={profLevel}
                          detailPath={detailPath}
                        />
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <div className="source-note mt-3">
        <p>
          Data source:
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
    </div>
  );
}

function ProficiencyCell({
  rowCode,
  proficiencyLevel,
  detailPath,
}: {
  rowCode: string;
  proficiencyLevel?: ProficiencyLevel;
  detailPath: string;
}) {
  const code =
    proficiencyLevel?.proficiencyLevelId?.toLowerCase() === "none"
      ? ""
      : proficiencyLevel?.proficiencyLevelId;

  return (
    <td className="h-20 min-w-[4rem] border-b border-l border-[#14275F] px-2 py-4 text-center align-middle text-xs text-light-text">
      {code ? (
        <Link
          to={`${detailPath}?skillId=${encodeURIComponent(rowCode)}`}
          className="inline-flex min-h-12 w-full min-w-0 items-center justify-center rounded-lg border border-light-accent-blue/30 bg-primary-blue/35 px-2 py-2.5 text-center text-xs font-bold leading-5 text-light-text shadow-[0_5px_14px_rgba(1,12,52,0.18)] transition hover:border-light-accent-blue hover:bg-primary-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-accent-blue"
        >
          <span className="max-w-full [overflow-wrap:anywhere]">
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
        </Link>
      ) : (
        <span className="sr-only">No proficiency level</span>
      )}
    </td>
  );
}
