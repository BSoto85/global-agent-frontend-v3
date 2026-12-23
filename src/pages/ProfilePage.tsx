import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { auth } from "@/config/firebase";
import { useAuth } from "@/context/AuthContext";
import { useUserProfile } from "@/context/UserProfileContext";
import { profileApi } from "@/api/profile";
import { statsApi } from "@/api/stats";
import type { Streak } from "@/types";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPen, faCircleQuestion, faRightFromBracket } from "@fortawesome/free-solid-svg-icons";
import ProgressReport from "@/components/ProgressReport";
import EditProfileModal from "@/components/EditProfileModal";
import HelpModal from "@/components/HelpModal";
import { useApp } from "@/context/AppContext";

export default function ProfilePage() {
  const { user, token } = useAuth();
  const { userProfile, userStats, setUserProfile, setUserStats } = useUserProfile();
  const { isHelpModalOpen, toggleHelpModal } = useApp();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [streak, setStreak] = useState<Streak | null>(null);

  useEffect(() => {
    if (!user || !token) return;

    async function fetchProfileAndStats() {
      try {
        const profile = await profileApi.getByUid(user!.uid, token!);
        setUserProfile(profile);

        const stats = await statsApi.getByUserId(profile.id, token!);
        setUserStats(stats);
      } catch (err: any) {
        const msg = err.message || "";
        if (msg.includes("401") || msg.includes("403") || msg.includes("Invalid Token") || msg.includes("No token")) {
          navigate("/login");
          return;
        }
        console.error("Failed to fetch profile or stats:", err);
      } finally {
        setIsLoading(false);
      }
    }

    fetchProfileAndStats();
  }, [user, token, navigate]);

  useEffect(() => {
    if (!user || !token) return;
    statsApi.getStreak(token).then(setStreak).catch(() => setStreak(null));
  }, [user, token]);

  async function handleLogout() {
    try {
      await auth.signOut();
      localStorage.removeItem("token");
      setUserProfile(null);
      setUserStats(null);
      navigate("/");
      toast.success("User logged out successfully!", { position: "top-center" });
    } catch (error: any) {
      toast.error(error.message, { position: "bottom-center" });
    }
  }

  function formatDate(dateString: string | null) {
    if (!dateString) return "00/00/0000";
    const [year, month, day] = new Date(dateString).toISOString().split("T")[0].split("-");
    return `${month}/${day}/${year}`;
  }

  if (isLoading) {
    return <div className="text-white min-h-[60vh] flex items-center justify-center text-2xl font-marcellus">Loading...</div>;
  }

  if (!userProfile || !userStats) {
    navigate("/login");
    return null;
  }

  return (
    <div className="max-w-2xl mx-auto py-8 px-4">
      <div className="flex justify-end gap-4 mb-4">
        <button onClick={toggleHelpModal} className="text-navy hover:text-gold">
          <FontAwesomeIcon icon={faCircleQuestion} size="xl" />
        </button>
        <button onClick={handleLogout} className="text-navy hover:text-gold">
          <FontAwesomeIcon icon={faRightFromBracket} size="xl" />
        </button>
      </div>

      <HelpModal isOpen={isHelpModalOpen} onClose={toggleHelpModal} />

      <div className="flex items-center gap-6 mb-6">
        <div className="w-28 h-28 rounded-full overflow-hidden border-2 border-gold flex-shrink-0">
          <img
            src={userProfile.photo || "https://res.cloudinary.com/dnqfg86zq/image/upload/t_Fill300x300/v1722043800/jfqgd8tngquhcbkphbf2.jpg"}
            alt="Profile"
            className="w-full h-full object-cover"
          />
        </div>
        <div>
          <h2 className="text-xl font-marcellus text-navy flex items-center gap-2">
            {userProfile.firstName} {userProfile.lastName}
            <button onClick={() => setIsProfileModalOpen(true)} className="text-navy hover:text-gold">
              <FontAwesomeIcon icon={faPen} />
            </button>
          </h2>
          <p className="text-navy text-sm">{userProfile.email}</p>
          <p className="text-navy text-sm">DOB: {formatDate(userProfile.dob)}</p>
        </div>
      </div>

      {streak && streak.currentStreak > 0 && (
        <p className="text-center text-gold font-marcellus mb-4">
          🔥 Detective streak: {streak.currentStreak} day{streak.currentStreak === 1 ? "" : "s"} (best: {streak.bestStreak})
        </p>
      )}

      <ProgressReport currentStats={userStats} />

      <div className="text-center mt-6">
        <button
          onClick={() => navigate("/countries")}
          className="bg-gold text-navy font-bold py-2 px-6 rounded-lg hover:bg-gold/80 transition-colors font-marcellus"
        >
          Open New Investigation
        </button>
      </div>

      <EditProfileModal isOpen={isProfileModalOpen} onClose={() => setIsProfileModalOpen(false)} />
    </div>
  );
}
