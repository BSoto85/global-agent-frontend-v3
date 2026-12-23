import { useEffect, useState } from "react";
import { Link, useParams, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useUserProfile } from "@/context/UserProfileContext";
import { statsApi } from "@/api/stats";
import type { CompletionResult } from "@/types";
import ProgressReport from "@/components/ProgressReport";
import type { Stats } from "@/types";

export default function ResultsPage() {
  const { caseFileId } = useParams<{ caseFileId: string }>();
  const location = useLocation();
  const { token } = useAuth();
  const { userProfile, userStats, setUserStats } = useUserProfile();
  const [stats, setStats] = useState<Stats | null>(null);
  const [hasUpdated, setHasUpdated] = useState(false);
  const [completion, setCompletion] = useState<CompletionResult | null>(null);

  const score = (location.state as any)?.score || 0;
  const totalQuestions = (location.state as any)?.totalQuestions || 0;

  useEffect(() => {
    if (userStats) setStats(userStats);
    else if (userProfile && token) {
      statsApi.getByUserId(userProfile.id, token).then((s) => {
        setStats(s);
        setUserStats(s);
      });
    }
  }, [userStats, userProfile, token]);

  function calculateXPEarned() {
    return score === 4 ? 125 : score * 25;
  }

  useEffect(() => {
    if (!stats || hasUpdated || !userProfile || !token) return;
    statsApi
      .complete({ articleId: Number(caseFileId), score, totalQuestions }, token)
      .then((result) => {
        setCompletion(result);
        setStats(result.stats);
        setUserStats(result.stats);
      })
      .catch(() => undefined)
      .finally(() => setHasUpdated(true));
  }, [stats, hasUpdated, score, totalQuestions, userProfile, token, caseFileId]);

  if (!stats) return <div className="text-navy min-h-[60vh] flex items-center justify-center text-2xl">Loading...</div>;

  return (
    <div className="max-w-2xl mx-auto py-8 px-4">
      <h2 className="text-2xl font-marcellus text-gold text-center mb-6">
        Case #{caseFileId}
      </h2>

      <div className="bg-navy/80 rounded-xl p-6 border border-teal/30 text-center mb-6">
        <p className="text-white text-lg font-marcellus mb-4">
          You got {score} out of {totalQuestions} questions!
        </p>

        {score <= 1 && (
          <>
            <p className="text-teal-light mb-2">Failing forward!</p>
            <div className="flex justify-center gap-2 mb-2">
              {[...Array(5)].map((_, i) => (
                <img
                  key={i}
                  src="https://res.cloudinary.com/dgifdj6nx/image/upload/v1722797489/GlobalAgent-CatLevelsNB1_zbxlfs.gif"
                  alt="cat"
                  className={`w-12 h-12 ${i >= 3 ? "hidden mobile:block" : ""}`}
                />
              ))}
            </div>
            <p className="text-teal-light">You got this!</p>
          </>
        )}

        {score > 1 && score < 4 && (
          <>
            <p className="text-teal-light mb-2">You're doing great!</p>
            <div className="flex justify-center gap-2 mb-2">
              {[...Array(4)].map((_, i) => (
                <img
                  key={i}
                  src="https://res.cloudinary.com/dgifdj6nx/image/upload/v1722620043/GlobalAgent-ConfettiCat_teulkc.gif"
                  alt="confetti"
                  className={`w-12 h-12 ${i >= 3 ? "hidden mobile:block" : ""}`}
                />
              ))}
            </div>
            <p className="text-teal-light">No bonus this time!</p>
          </>
        )}

        {score === 4 && (
          <>
            <p className="text-teal-light mb-2">Wow you got them all correct!</p>
            <div className="flex justify-center gap-2 mb-2">
              {[...Array(4)].map((_, i) => (
                <img
                  key={i}
                  src="https://res.cloudinary.com/dgifdj6nx/image/upload/v1722620587/GlobalAgent-ConfettiOnlyNB_elnjhf.gif"
                  alt="confetti"
                  className={`w-12 h-12 ${i >= 3 ? "hidden mobile:block" : ""}`}
                />
              ))}
            </div>
            <p className="text-teal-light">Great detective work!</p>
            {!completion?.practice && (
              <p className="text-gold font-bold">Bonus XP: {calculateXPEarned() - score * 25}</p>
            )}
          </>
        )}

        {completion?.practice && (
          <p className="text-teal-light mt-2">
            Practice replay — you already earned XP for this case!
          </p>
        )}
        {completion && !completion.practice && completion.currentStreak > 1 && (
          <p className="text-gold font-bold mt-2">
            🔥 {completion.currentStreak}-day case streak!
          </p>
        )}

        <p className="text-white font-marcellus mt-4">
          Total XP Earned: <span className="text-gold">{completion ? completion.xpAwarded : calculateXPEarned()}</span>
        </p>

        <div className="mt-6">
          <Link
            to="/countries"
            className="bg-gold text-navy font-bold py-2 px-6 rounded-lg hover:bg-gold/80 transition-colors font-marcellus inline-block"
          >
            New Game
          </Link>
        </div>
      </div>

      <ProgressReport currentStats={stats} />
    </div>
  );
}
