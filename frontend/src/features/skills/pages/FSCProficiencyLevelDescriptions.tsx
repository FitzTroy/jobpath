import React, { useEffect, useMemo, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  fetchProficiencyLevels,
  type ProficiencyLevel,
} from "../../../services/api/api";

type ProficiencyRow = ProficiencyLevel["proficiency_levels"][number];

export default function FSCProficiencyLevelDescriptions() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [rows, setRows] = useState<ProficiencyRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const selectedLevel = searchParams.get("level");

  useEffect(() => {
    let cancelled = false;

    async function loadProficiencyLevels() {
      setLoading(true);
      setError(null);

      try {
        const data = await fetchProficiencyLevels();
        const levels = Array.isArray(data)
          ? data.flatMap((entry) => entry.proficiency_levels || [])
          : [];

        if (!cancelled) {
          setRows(levels);
        }
      } catch (err) {
        if (!cancelled) {
          setError("Failed to load FSC proficiency level descriptions.");
          setRows([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadProficiencyLevels();

    return () => {
      cancelled = true;
    };
  }, []);

  const sortedRows = useMemo(
    () =>
      [...rows]
        .filter((row) => row.level !== 0)
        .sort((a, b) => a.level - b.level),
    [rows],
  );

  return (
    <div>
      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="section-label">Functional skills reference</p>
          <h2 className="section-title mt-2">
            FSC Proficiency Level Descriptions
          </h2>
          <p className="body-copy mt-2">
            Reference guide for Functional Skill Proficiency Descriptors.
          </p>
        </div>
        <button onClick={() => navigate(-1)} className="back-button">
          <ArrowLeft aria-hidden="true" />
          Back
        </button>
      </div>

      {selectedLevel ? (
        <div className="page-panel mb-4 border-light-accent-blue/25 px-5 py-4 text-sm text-light-text/90">
          Viewing descriptor for proficiency level{" "}
          <span className="font-semibold text-light-accent-blue">
            {selectedLevel}
          </span>
          .
        </div>
      ) : null}

      {error ? <div className="mb-4 text-red-200">{error}</div> : null}

      <div className="page-panel-strong p-3 text-light-text sm:p-5">
        {loading ? (
          <div className="px-3 py-3 text-light-text/70">
            Loading proficiency level descriptions...
          </div>
        ) : sortedRows.length === 0 ? (
          <div className="px-3 py-3 text-light-text/70">
            No proficiency level descriptions available.
          </div>
        ) : (
          <div className="dense-scroll-shell max-h-[72vh]">
            <table className="min-w-[1040px] w-full border-separate border-spacing-0 text-sm">
              <thead className="dense-table-header">
                <tr className="dense-table-heading-row">
                  <th className="w-36 border-b border-r border-[#14275F] px-5 py-4 text-center text-sm font-bold">
                    Proficiency Level
                  </th>
                  <th className="w-[31%] border-b border-r border-[#14275F] px-5 py-4 text-left font-bold">
                    Knowledge and Abilities
                  </th>
                  <th className="w-[31%] border-b border-r border-[#14275F] px-5 py-4 text-left font-bold">
                    Autonomy and Complexity
                  </th>
                  <th className="w-[31%] border-b border-[#14275F] px-5 py-4 text-left font-bold">
                    Responsibility
                  </th>
                </tr>
                <tr className="dense-table-support-row text-xs leading-5 text-light-text/78">
                  <th className="border-b border-r border-[#14275F] px-5 py-3 text-center font-semibold">
                    Level
                  </th>
                  <th className="border-b border-r border-[#14275F] px-5 py-3 text-left font-medium">
                    Required to support work as described under Responsibility,
                    Autonomy and Complexity
                  </th>
                  <th className="border-b border-r border-[#14275F] px-5 py-3 text-left font-medium">
                    Degree of decision-making and degree of difficulty of
                    situations and tasks
                  </th>
                  <th className="border-b border-[#14275F] px-5 py-3 text-left font-medium">
                    Degree of supervision and accountability
                  </th>
                </tr>
              </thead>
              <tbody>
                {sortedRows.map((row, index) => {
                  const isSelected = selectedLevel === String(row.level);

                  return (
                    <tr
                      key={row.level}
                      className={`align-top transition hover:bg-primary-blue/18 ${
                        isSelected
                          ? "bg-gradient-to-r from-cyan-500/30 via-sky-500/25 to-blue-600/30 shadow-[inset_0_0_0_1px_rgba(103,232,249,0.65)]"
                          : index % 2 === 0
                            ? "bg-light-text/[0.045]"
                            : "bg-deep-bg/22"
                      }`}
                    >
                      <td className="border-b border-r border-[#14275F] px-5 py-6 text-center">
                        <div
                          className={`mx-auto flex h-14 w-14 items-center justify-center rounded-xl border text-lg font-bold shadow-[0_8px_20px_rgba(1,12,52,0.24)] ${
                            isSelected
                              ? "border-cyan-200 bg-cyan-300 text-slate-950"
                              : "border-light-accent-blue/35 bg-primary-blue/45 text-light-text"
                          }`}
                        >
                          {row.level}
                        </div>
                      </td>
                      <td
                        className={`border-b border-r border-[#14275F] px-5 py-6 text-left leading-7 ${
                          isSelected ? "text-light-text" : "text-light-text/90"
                        }`}
                      >
                        {row.knowledge_and_abilities}
                      </td>
                      <td
                        className={`border-b border-r border-[#14275F] px-5 py-6 text-left leading-7 ${
                          isSelected ? "text-light-text" : "text-light-text/90"
                        }`}
                      >
                        {row.autonomy_and_complexity}
                      </td>
                      <td
                        className={`border-b border-[#14275F] px-5 py-6 text-left leading-7 ${
                          isSelected ? "text-light-text" : "text-light-text/90"
                        }`}
                      >
                        {row.responsibility}
                      </td>
                    </tr>
                  );
                })}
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
            Philippine Skills Framework – AI Initiative (PSF-AAI)
          </a>
        </p>
      </div>
    </div>
  );
}
