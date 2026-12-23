import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useUserProfile } from "@/context/UserProfileContext";
import { profileApi } from "@/api/profile";
import detectiveImage from "@/assets/vecteezy_detective-office-with-desk-board-and-evidences_17535825.jpg";

export default function Home() {
  const { user, token } = useAuth();
  const { userProfile, setUserProfile } = useUserProfile();
  const navigate = useNavigate();
  const [dob, setDob] = useState("");
  const [saveError, setSaveError] = useState("");

  async function saveBirthday(e: React.FormEvent) {
    e.preventDefault();
    if (!userProfile || !token || !dob) return;
    try {
      const updated = await profileApi.update(userProfile.id, { dob }, token);
      setUserProfile(updated);
    } catch {
      setSaveError("Could not save your birthday. Please try again.");
    }
  }

  const needsBirthday = !!user && !!userProfile && !userProfile.dob;

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center px-4 text-center">
      <div className="max-w-2xl bg-navy/60 rounded-xl p-8 border border-teal/30 mb-8">
        <p className="text-teal-light font-marcellus text-lg leading-relaxed">
          Welcome to Global Agent, where current events become your next big
          case! Join our elite team of young investigators to uncover the
          truth behind today's headlines! Are you ready to earn detective
          badges and rise through the ranks from Rookie to Master Sleuth?
        </p>
      </div>

      {needsBirthday && (
        <form
          onSubmit={saveBirthday}
          className="max-w-md bg-navy/80 rounded-xl p-6 border border-gold/40 mb-8 w-full"
        >
          <p className="text-teal-light font-marcellus mb-4">
            Welcome, detective! Tell us your birthday so we can pick the right
            cases for you.
          </p>
          <div className="flex gap-3 justify-center">
            <input
              type="date"
              aria-label="Date of birth"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              className="rounded-lg px-3 py-2 text-navy"
              required
            />
            <button
              type="submit"
              className="bg-gold text-navy font-bold px-5 py-2 rounded-lg font-marcellus"
            >
              Save
            </button>
          </div>
          {saveError && <p className="text-red-300 text-sm mt-3">{saveError}</p>}
        </form>
      )}

      <button
        onClick={() => navigate(user ? "/countries" : "/login")}
        className="bg-gold text-navy font-bold text-lg px-8 py-3 rounded-lg hover:bg-gold/80 transition-colors font-marcellus mb-8"
      >
        START INVESTIGATING!
      </button>

      <div className="max-w-md">
        <img
          src={detectiveImage}
          alt="Detective looking through case board"
          className="w-full h-auto"
        />
      </div>
    </div>
  );
}
