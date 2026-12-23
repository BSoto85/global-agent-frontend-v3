import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useUserProfile } from "@/context/UserProfileContext";
import { statsApi } from "@/api/stats";
import type { LeaderboardEntry } from "@/types";

export default function LeaderboardPage() {
  const { user } = useAuth();
  const { userProfile } = useUserProfile();
  const [usersXP, setUsersXP] = useState<LeaderboardEntry[]>([]);
  const [board, setBoard] = useState<"week" | "all">("week");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchBoard =
      board === "week"
        ? statsApi.getWeeklyLeaderboard()
        : statsApi.getLeaderboard();
    fetchBoard.then((data) => {
      setUsersXP([...data].sort((a, b) => b.xp - a.xp));
    });
  }, [board]);

  const myIndex = userProfile
    ? usersXP.findIndex((u) => u.userId === userProfile.id)
    : -1;
  const nextEntry = myIndex > 0 ? usersXP[myIndex - 1] : null;
  const xpToBeatNext = nextEntry ? nextEntry.xp - usersXP[myIndex].xp : 0;

  function handleClick() {
    userProfile ? navigate("/countries") : navigate("/login");
  }

  function medalForIndex(i: number) {
    if (i === 0) return "\uD83E\uDD47";
    if (i === 1) return "\uD83E\uDD48";
    if (i === 2) return "\uD83E\uDD49";
    return String(i + 1);
  }

  return (
    <div className="max-w-2xl mx-auto py-8 px-4">
      <h1 className="text-3xl font-marcellus text-gold text-center mb-6">
        LEADERBOARD
      </h1>

      <div className="flex justify-center gap-3 mb-6">
        <button
          onClick={() => setBoard("week")}
          className={`px-4 py-1 rounded-lg font-marcellus ${
            board === "week" ? "bg-gold text-navy" : "bg-teal/30 text-teal-light"
          }`}
        >
          This Week
        </button>
        <button
          onClick={() => setBoard("all")}
          className={`px-4 py-1 rounded-lg font-marcellus ${
            board === "all" ? "bg-gold text-navy" : "bg-teal/30 text-teal-light"
          }`}
        >
          All Time
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-teal/30 text-navy font-marcellus">
              <th className="py-2 text-left">Rank</th>
              <th className="py-2 text-left">Name</th>
              <th className="py-2 text-right">XP</th>
            </tr>
          </thead>
          <tbody>
            {usersXP.map((entry, i) => (
              <tr
                key={entry.userId}
                className={`border-b border-teal/20 ${
                  userProfile && entry.userId === userProfile.id ? "bg-gold/30 text-navy font-bold" : "text-navy"
                }`}
              >
                <td className="py-3 text-2xl">{medalForIndex(i)}</td>
                <td className="py-3 font-marcellus">
                  {entry.firstName} {entry.lastName ? entry.lastName[0] + "." : ""}
                </td>
                <td className="py-3 text-right font-courier">{entry.xp}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="text-center mt-6 space-y-4">
        {userProfile && myIndex === 0 ? (
          <p className="text-navy">
            You're <span className="text-white font-bold">#1!</span> Let's keep it that way!
          </p>
        ) : userProfile && myIndex > 0 ? (
          <p className="text-navy">
            <span className="text-white font-bold">{userProfile.firstName}</span>, you are only{" "}
            <span className="text-white font-bold">{xpToBeatNext + 25}</span> XP away from beating{" "}
            <span className="text-white font-bold">{nextEntry?.firstName}</span>!
          </p>
        ) : userProfile ? (
          <p className="text-navy">
            You're not on the leaderboard yet — solve a case to join the ranks!
          </p>
        ) : (
          <p className="text-navy">Let's solve some cases!</p>
        )}
        <button
          onClick={handleClick}
          className="bg-gold text-navy font-bold py-2 px-6 rounded-lg hover:bg-gold/80 transition-colors font-marcellus"
        >
          OPEN NEW INVESTIGATION
        </button>
      </div>
    </div>
  );
}
