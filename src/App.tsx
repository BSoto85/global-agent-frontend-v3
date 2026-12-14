import { Routes, Route, Navigate } from "react-router-dom";
import { type ReactNode } from "react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useAuth } from "@/context/AuthContext";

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

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="text-white min-h-[60vh] flex items-center justify-center text-2xl font-marcellus">
        Loading...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

export default function App() {
  return (
    <div className="min-h-screen bg-teal-light font-marcellus">
      <NavBar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/leaderboard" element={<LeaderboardPage />} />
        <Route path="/about" element={<About />} />
        <Route
          path="/profile/:uid"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/countries"
          element={
            <ProtectedRoute>
              <CountriesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/countries/:countryId/casefiles"
          element={
            <ProtectedRoute>
              <CaseFilesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/countries/:countryId/case_files/:caseFileId"
          element={
            <ProtectedRoute>
              <CaseDetailsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/countries/:countryId/case_files/:caseFileId/questions"
          element={
            <ProtectedRoute>
              <QuestionsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/countries/:countryId/case_files/:caseFileId/questions/results"
          element={
            <ProtectedRoute>
              <ResultsPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <ToastContainer />
    </div>
  );
}
