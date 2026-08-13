import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import detectiveImage from "@/assets/vecteezy_detective-office-with-desk-board-and-evidences_17535825.jpg";

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();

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
