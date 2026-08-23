import React, { useState, useEffect } from "react";
import { ArrowDownUp, ArrowLeft } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { tracks, levelOrder } from "../data/careerData";
import {
  fetchCareerSummaries,
  type CareerSummary,
} from "../../../services/api/api";
import { useCareerStore } from "../../../store/careers/careerStore";

export default function CareerSelectPage() {
  const navigate = useNavigate();
  const { setSelectedCareerPath, setSelectedCareerId, clearAssessmentResults } =
    useCareerStore();
  const [careerPath, setCareerPath] = useState("");
  const [career, setCareer] = useState("");
  const [sortByLevel, setSortByLevel] = useState(true);
  const [allCareers, setAllCareers] = useState<CareerSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCareers() {
      try {
        const data = await fetchCareerSummaries();
        setAllCareers(data);
      } catch (error) {
        console.error("Failed to fetch careers:", error);
      } finally {
        setLoading(false);
      }
    }
    loadCareers();
  }, []);

  // Filter careers based on selected career path
  const filteredCareers = careerPath
    ? allCareers.filter((c) => {
        if (Array.isArray(c.careerPath)) {
          return c.careerPath.includes(careerPath);
        }
        return c.careerPath === careerPath;
      })
    : [];

  // Sort careers by level if needed
  const sortedCareers = sortByLevel
    ? [...filteredCareers].sort((a, b) => {
        const levelA = levelOrder[a.careerLevel] || 0;
        const levelB = levelOrder[b.careerLevel] || 0;
        return levelA - levelB; // Lower level numbers first (Associate = 1 up to C-Level = 9)
      })
    : filteredCareers;

  return (
    <>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="section-label mb-2">Self Assessment</p>
          <h2 className="section-title">Select Your Career Path</h2>
          <p className="body-copy mt-2">
            Choose a career track and specific role to begin your assessment
          </p>
        </div>
        <Link to="/" className="back-button">
          <ArrowLeft aria-hidden="true" />
          Back to Home
        </Link>
      </div>

      <div className="page-panel-strong p-6 sm:p-8">
        <div className="mx-auto max-w-3xl">
          <div className="mb-6">
            <label className="form-label" htmlFor="career-path">
              Select Career Path
            </label>
            <select
              id="career-path"
              value={careerPath}
              onChange={(e) => {
                const newPath = e.target.value;
                setCareerPath(newPath);
                setCareer(""); // Reset career selection when path changes
              }}
              className="form-control"
              style={{ color: careerPath === "" ? "#9CA3AF" : "#1F2937" }}
              disabled={loading}
            >
              <option value="" disabled className="text-gray-400">
                {loading ? "Loading..." : "--Select a career path--"}
              </option>
              {tracks.map((track) => (
                <option key={track} value={track} style={{ color: "#1F2937" }}>
                  {track}
                </option>
              ))}
            </select>
          </div>

          <div className="mb-8">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <label className="form-label mb-0" htmlFor="career-role">
                Select Career
              </label>
              <button
                type="button"
                onClick={() => setSortByLevel(!sortByLevel)}
                className="inline-flex items-center gap-2 rounded-lg px-2 py-1 text-xs font-semibold text-soft-lavender-blue transition hover:bg-light-text/10 hover:text-light-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-accent-blue"
                aria-pressed={sortByLevel}
              >
                <ArrowDownUp className="h-4 w-4" aria-hidden="true" />
                {sortByLevel ? "Sorted by level" : "Original order"}
              </button>
            </div>
            <select
              id="career-role"
              value={career}
              onChange={(e) => {
                const newCareer = e.target.value;
                setCareer(newCareer);
              }}
              className="form-control"
              style={{ color: career === "" ? "#9CA3AF" : "#1F2937" }}
              disabled={!careerPath || loading}
            >
              <option value="" disabled className="text-gray-400">
                {!careerPath
                  ? "--Select a career path first--"
                  : sortedCareers.length === 0
                    ? "No careers available"
                    : "--Select a career--"}
              </option>
              {sortedCareers.map((c) => (
                <option
                  key={c.careerId}
                  value={c.careerId}
                  style={{ color: "#1F2937" }}
                >
                  {c.careerTitle}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-center">
            <button
              onClick={() => {
                if (careerPath && career) {
                  // Save to store only when button is clicked
                  setSelectedCareerPath(careerPath);
                  setSelectedCareerId(career);
                  clearAssessmentResults();
                  navigate("/careers/skills-assessment");
                }
              }}
              disabled={!careerPath || !career}
              className="app-button-primary w-full"
            >
              Start Self-Assessment
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
