import { Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import NavBar from "@/components/NavBar";
import Home from "@/pages/Home";
import ProfilePage from "@/pages/ProfilePage";
import LeaderboardPage from "@/pages/LeaderboardPage";
import CountriesPage from "@/pages/CountriesPage";
import CaseFilesPage from "@/pages/CaseFilesPage";
import CaseDetailsPage from "@/pages/CaseDetailsPage";
import QuestionsPage from "@/pages/QuestionsPage";
import ResultsPage from "@/pages/ResultsPage";
import NotFoundPage from "@/pages/NotFoundPage";
import About from "@/components/About";
import Login from "@/components/Login";
import Register from "@/components/Register";

export default function App() {
  return (
    <div className="min-h-screen bg-teal-light font-marcellus">
      <NavBar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/leaderboard" element={<LeaderboardPage />} />
        <Route path="/profile/:uid" element={<ProfilePage />} />
        <Route path="/about" element={<About />} />
        <Route path="/countries" element={<CountriesPage />} />
        <Route path="/countries/:countryId/casefiles" element={<CaseFilesPage />} />
        <Route path="/countries/:countryId/case_files/:caseFileId" element={<CaseDetailsPage />} />
        <Route path="/countries/:countryId/case_files/:caseFileId/questions" element={<QuestionsPage />} />
        <Route path="/countries/:countryId/case_files/:caseFileId/questions/results" element={<ResultsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <ToastContainer />
    </div>
  );
}
