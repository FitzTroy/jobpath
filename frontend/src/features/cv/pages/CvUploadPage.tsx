import axios from "axios";
import React, { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { analyzeCv } from "../../../services/api/api";
import { useCvStore } from "../../../store/cv/cvStore";
import { parseResumeFile } from "../../../utils/resumeFileParser";

export default function CvUploadPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cvText = useCvStore((state) => state.cvText);
  const uploadedFileName = useCvStore((state) => state.uploadedFileName);
  const setDraft = useCvStore((state) => state.setDraft);
  const setAnalysis = useCvStore((state) => state.setAnalysis);
  const [loading, setLoading] = useState(false);
  const [fileReading, setFileReading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileSelection(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];
    if (!file) return;

    setError(null);
    setAnalysis(null);
    setDraft(cvText, file.name);
    setFileReading(true);

    try {
      const parsed = await parseResumeFile(file);
      if (!parsed.text.trim()) {
        setError(
          "I could not extract readable resume text from that file. Try another file or paste the CV content instead.",
        );
        return;
      }
      setDraft(parsed.text, file.name);
    } catch (parseError) {
      setDraft("", file.name);
      setError(
        parseError instanceof Error
          ? parseError.message
          : "I could not read that file.",
      );
    } finally {
      setFileReading(false);
    }
  }

  async function handleAnalyze() {
    if (!cvText.trim()) {
      setError("Upload a resume file or paste the CV text first.");
      return;
    }

    setLoading(true);
    setError(null);
    setAnalysis(null);

    try {
      const response = await analyzeCv({ cvText, fileName: uploadedFileName });
      setAnalysis(response);
      navigate("/cv-upload/results");
    } catch (requestError) {
      setAnalysis(null);
      if (axios.isAxiosError(requestError)) {
        setError(
          typeof requestError.response?.data?.message === "string"
            ? requestError.response.data.message
            : "The CV could not be analyzed right now. Please check the text and try again.",
        );
      } else {
        setError(
          "The CV could not be analyzed right now. Please check the text and try again.",
        );
      }
    } finally {
      setLoading(false);
    }
  }

  function handleClearText() {
    setDraft("", null);
    setAnalysis(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  return (
    <div className="space-y-8">
      <section className="page-panel-strong p-6 md:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1">
            <p className="section-label mb-2">CV Upload</p>
            <h2 className="section-title">Upload Your CV</h2>
            <p className="body-copy mt-3">
              Upload a resume or paste your profile, then scan it for skill
              signals and a dedicated recommendation.
            </p>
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
      </section>

      <section className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(280px,0.85fr)]">
        <div className="page-panel p-6 md:p-8">
          <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
            <div>
              <h3 className="text-3xl font-bold text-light-text">
                CV / Resume Reader
              </h3>
              <p className="mt-2 max-w-[62ch] text-light-text/75">
                Upload a PDF, DOCX, or text file, or paste your profile below.
                We&apos;ll analyze it and open a separate results page.
              </p>
            </div>
          </div>

          <div className="rounded-[1.75rem] border border-light-text/12 bg-deep-bg/35 p-4">
            <div className="flex flex-col gap-3 border-b border-light-text/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-light-text">
                  Add resume file
                </p>
                <p className="mt-1 text-xs text-light-text/60">
                  Supported: PDF, DOCX, TXT.
                </p>
              </div>
              <label className="app-button-secondary cursor-pointer px-4 py-3 text-sm">
                Choose File
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.txt,.md,.text"
                  className="hidden"
                  onChange={handleFileSelection}
                />
              </label>
            </div>

            <div className="my-4 rounded-2xl border border-dashed border-light-text/18 bg-light-text/[0.04] px-4 py-3 text-sm text-light-text/70">
              {fileReading
                ? "Reading file and extracting resume text..."
                : uploadedFileName
                  ? `Selected file: ${uploadedFileName}`
                  : "No file selected yet. You can also paste your profile below."}
            </div>

            <label
              htmlFor="cvText"
              className="mb-2 block text-sm font-semibold text-light-text"
            >
              Paste or review CV text
            </label>
            <textarea
              id="cvText"
              value={cvText}
              onChange={(event) =>
                setDraft(event.target.value, uploadedFileName)
              }
              placeholder="Paste the CV text here, or type a skills summary like: SQL, Python, Tableau, dashboarding, data pipelines, 3 years as data analyst, machine learning, Power BI, certifications..."
              className="min-h-[18rem] w-full rounded-2xl border border-light-text/16 bg-navy-bg/35 p-5 text-sm leading-7 text-light-text placeholder:text-light-text/40 focus:border-light-accent-blue/70 focus:outline-none focus:ring-4 focus:ring-light-accent-blue/15"
            />
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleAnalyze}
              disabled={loading || fileReading}
              className="app-button-primary"
            >
              {fileReading
                ? "Preparing file..."
                : loading
                  ? "Scanning CV..."
                  : "Analyze CV"}
            </button>
            <button
              type="button"
              onClick={handleClearText}
              disabled={
                loading || fileReading || (!cvText && !uploadedFileName)
              }
              className="app-button-secondary"
            >
              Reset
            </button>
          </div>

          {error ? (
            <div className="mt-5 rounded-2xl border border-rose-300/50 bg-rose-500/15 p-4 text-sm text-rose-50">
              {error}
            </div>
          ) : null}
        </div>

        <div className="space-y-5">
          <div className="app-card border-light-accent-blue/20 bg-gradient-to-br from-light-accent-blue/12 to-card-bg/20">
            <h3 className="text-3xl font-bold text-light-text">
              How this step works
            </h3>
            <p className="mt-3 text-light-text/80">
              The upload page is now focused on input only. After scanning,
              you&apos;ll land on a separate results screen that matches the
              review-results layout.
            </p>
            <div className="mt-6 space-y-3 text-sm text-light-text/80">
              <div className="rounded-xl border border-light-text/10 bg-light-text/[0.04] px-4 py-3">
                1. Upload or paste your CV content
              </div>
              <div className="rounded-xl border border-light-text/10 bg-light-text/[0.04] px-4 py-3">
                2. We extract role and skill signals
              </div>
              <div className="rounded-xl border border-light-text/10 bg-light-text/[0.04] px-4 py-3">
                3. Results open in a dedicated recommendation page
              </div>
            </div>
          </div>

          <div className="app-card">
            <h3 className="text-2xl font-bold text-light-text">Best for</h3>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="rounded-full border border-light-text/20 bg-card-bg/40 px-3 py-1.5 text-xs font-semibold text-light-text/85">
                Existing resume owners
              </span>
              <span className="rounded-full border border-light-text/20 bg-card-bg/40 px-3 py-1.5 text-xs font-semibold text-light-text/85">
                Quick JobPath recommendation
              </span>
              <span className="rounded-full border border-light-text/20 bg-card-bg/40 px-3 py-1.5 text-xs font-semibold text-light-text/85">
                Skill-gap overview
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
