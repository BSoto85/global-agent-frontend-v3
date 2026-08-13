import type { Stats } from "@/types";
import { getRank, ranks } from "@/utils/ranks";
import { calculateXPProgress } from "@/utils/helpers";

interface ProgressReportProps {
  currentStats: Stats;
}

export default function ProgressReport({ currentStats }: ProgressReportProps) {
  const userRank = getRank(currentStats.xp);
  const currentRankIndex = ranks.findIndex((rank) => rank.name === userRank);
  const nextRank =
    currentRankIndex + 1 < ranks.length
      ? ranks[currentRankIndex + 1]
      : ranks[currentRankIndex];
  const nextBadgeXP = nextRank.minXp;
  const xpNeededForNextBadge = nextBadgeXP - currentStats.xp;

  return (
    <div className="bg-navy rounded-xl p-6 border border-teal/30">
      <div className="mb-4">
        <h2 className="text-xl font-marcellus text-white">
          Rank: <span className="text-gold font-bold">{userRank}</span>
        </h2>
      </div>

      <div className="mb-2">
        <div className="w-full bg-teal/50 rounded-full h-4 overflow-hidden">
          <div
            className="bg-gold h-full rounded-full transition-all duration-500"
            style={{ width: `${calculateXPProgress(currentStats)}%` }}
          />
        </div>
        <p className="text-teal-light text-sm mt-1 text-right font-courier">
          {currentStats.xp}/{nextBadgeXP} XP
        </p>
      </div>

      <p className="text-gray text-sm mb-4">
        Earn {xpNeededForNextBadge} more XP to level up!
      </p>

      <div className="grid grid-cols-3 gap-4 text-center">
        <div>
          <p className="text-gold text-lg font-bold">{currentStats.gamesPlayed}</p>
          <p className="text-teal-light text-xs">Games Played</p>
        </div>
        <div>
          <p className="text-gold text-lg font-bold">{currentStats.questionsCorrect}</p>
          <p className="text-teal-light text-xs">Correct</p>
        </div>
        <div>
          <p className="text-gold text-lg font-bold">{currentStats.questionsWrong}</p>
          <p className="text-teal-light text-xs">Wrong</p>
        </div>
      </div>
    </div>
  );
}
