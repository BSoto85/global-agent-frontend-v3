import { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useUserProfile } from "@/context/UserProfileContext";
import { questionsApi } from "@/api/questions";
import { profileApi } from "@/api/profile";
import { shuffleAnswers, calculateAge } from "@/utils/helpers";
import type { ShuffledQuestion } from "@/types";

export default function QuestionsPage() {
  const { caseFileId, countryId } = useParams<{ caseFileId: string; countryId: string }>();
  const { user, token } = useAuth();
  const { userProfile, setUserProfile } = useUserProfile();
  const navigate = useNavigate();
  const location = useLocation();

  const [questions, setQuestions] = useState<ShuffledQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState("");
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [questionsReady, setQuestionsReady] = useState(false);

  useEffect(() => {
    if (!caseFileId || !user || !token) return;

    async function load() {
      try {
        let profile = userProfile;
        if (!profile) {
          profile = await profileApi.getByUid(user.uid, token);
          setUserProfile(profile);
        }
        const fetchFn = profile?.dob && calculateAge(profile.dob) >= 15
          ? questionsApi.getOlderByArticleId(Number(caseFileId))
          : questionsApi.getYoungerByCaseFileId(Number(caseFileId));

        const data = await fetchFn;
        if (data.length === 0) {
          setFetchError("No questions available for this case.");
          return;
        }

        // The quiz is designed as four questions; cap defensively so legacy
        // duplicate rows can never stretch it longer.
        const shuffled = data.slice(0, 4).map((q) => ({
          ...q,
          answers: shuffleAnswers([
            q.correctAnswer,
            q.incorrectAnswer1,
            q.incorrectAnswer2,
            q.incorrectAnswer3,
          ]),
        }));
        setQuestions(shuffled);
        setQuestionsReady(true);
      } catch (err: any) {
        setFetchError(err.message || "Failed to load questions.");
      }
    }

    load();
  }, [caseFileId, user, token, userProfile, location.state?.refresh]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const current = questions[currentIdx];
    const isCorrect = selectedAnswer === current.correctAnswer;

    if (isCorrect) setScore((s) => s + 1);

    if (currentIdx === questions.length - 1) {
      const finalScore = isCorrect ? score + 1 : score;
      navigate(`/countries/${countryId}/case_files/${caseFileId}/questions/results`, {
        state: { score: finalScore, totalQuestions: questions.length },
      });
    } else {
      setCurrentIdx((i) => i + 1);
      setSelectedAnswer("");
    }
  }

  if (fetchError) {
    return <div className="text-red-400 text-center py-12 font-marcellus">{fetchError}</div>;
  }

  if (!questionsReady || questions.length === 0) {
    return <div className="text-white min-h-[60vh] flex items-center justify-center text-2xl font-marcellus">Loading questions...</div>;
  }

  const current = questions[currentIdx];
  const progress = ((currentIdx + 1) / questions.length) * 100;

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="bg-navy/80 rounded-xl p-8 max-w-lg w-full border border-teal/30">
        <div className="w-full bg-teal/30 rounded-full h-3 mb-6 overflow-hidden">
          <div
            className="bg-gold h-full rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>

        <h2 className="text-white font-marcellus text-lg mb-6">{current.question}</h2>

        <form onSubmit={handleSubmit} className="space-y-3">
          {current.answers.map((answer, i) => (
            <label
              key={i}
              className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                selectedAnswer === answer
                  ? "border-gold bg-gold/10 text-gold"
                  : "border-teal/30 text-teal-light hover:border-teal"
              }`}
            >
              <input
                type="radio"
                name="answer"
                value={answer}
                checked={selectedAnswer === answer}
                onChange={(e) => setSelectedAnswer(e.target.value)}
                className="accent-gold"
              />
              {answer}
            </label>
          ))}

          <button
            type="submit"
            disabled={!selectedAnswer}
            className="w-full bg-gold text-navy font-bold py-2 rounded-lg hover:bg-gold/80 transition-colors font-marcellus disabled:opacity-50 disabled:cursor-not-allowed mt-4"
          >
            Submit
          </button>
        </form>
      </div>
    </div>
  );
}
