import { Navigate, Route, Routes } from "react-router-dom";
import AccountPage from "../features/account/pages/AccountPage";
import CreateAccountPage from "../features/auth/pages/CreateAccountPage";
import LoginPage from "../features/auth/pages/LoginPage";
import RecoverPasswordPage from "../features/auth/pages/RecoverPasswordPage";
import CareerMapPage from "../features/careers/pages/CareerMapPage";
import CareerOverview from "../features/careers/pages/CareerOverview";
import CareerSelectPage from "../features/careers/pages/CareerSelectPage";
import CareersPage from "../features/careers/pages/CareersPage";
import ReviewAssessmentPage from "../features/careers/pages/ReviewAssessmentPage";
import ReviewResultsPage from "../features/careers/pages/ReviewResultsPage";
import SkillAssessmentPage from "../features/careers/pages/SkillAssessmentPage";
import AboutUsPage from "../features/content/pages/AboutUsPage";
import CurriculumDevelopmentPage from "../features/content/pages/CurriculumDevelopmentPage";
import HomePage from "../features/content/pages/HomePage";
import HowItWorksPage from "../features/content/pages/HowItWorksPage";
import CvUploadPage from "../features/cv/pages/CvUploadPage";
import CvUploadResultsPage from "../features/cv/pages/CvUploadResultsPage";
import EnablingSkillsPage from "../features/skills/pages/EnablingSkillsPage";
import FSCProficiencyLevelDescriptions from "../features/skills/pages/FSCProficiencyLevelDescriptions";
import FunctionalSkillsPage from "../features/skills/pages/FunctionalSkillsPage";
import PQFLevelDescription from "../features/skills/pages/PQFLevelDescription";
import SkillMapPage from "../features/skills/pages/SkillMapPage";
import SkillsOverview from "../features/skills/pages/SkillsOverview";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/career-map" element={<CareerMapPage />} />
      <Route path="/skill-map" element={<SkillMapPage />} />
      <Route path="/career-select" element={<CareerSelectPage />} />
      <Route path="/cv-upload" element={<CvUploadPage />} />
      <Route path="/cv-upload/results" element={<CvUploadResultsPage />} />
      <Route path="/how-it-works" element={<HowItWorksPage />} />
      <Route path="/review-results" element={<ReviewResultsPage />} />
      <Route
        path="/careers/skills-assessment"
        element={<SkillAssessmentPage />}
      />
      <Route
        path="/careers/review-assessment"
        element={<ReviewAssessmentPage />}
      />
      <Route path="/careers/:careerId" element={<CareersPage />} />
      <Route path="/careers" element={<CareersPage />} />
      <Route path="/skills-overview" element={<SkillsOverview />} />
      <Route path="/functional-skills" element={<FunctionalSkillsPage />} />
      <Route path="/enabling-skills" element={<EnablingSkillsPage />} />
      <Route path="/careers-overview" element={<CareerOverview />} />
      <Route
        path="/FSCProficiencyLevelDescriptions"
        element={<FSCProficiencyLevelDescriptions />}
      />
      <Route path="/PQFLevelDescription" element={<PQFLevelDescription />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/create-account" element={<CreateAccountPage />} />
      <Route path="/recover-password" element={<RecoverPasswordPage />} />
      <Route path="/account" element={<AccountPage />} />
      <Route path="/about-us" element={<AboutUsPage />} />
      <Route
        path="/curriculum-development"
        element={<CurriculumDevelopmentPage />}
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
