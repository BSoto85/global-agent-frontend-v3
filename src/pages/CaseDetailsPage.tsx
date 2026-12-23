import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useUserProfile } from "@/context/UserProfileContext";
import { caseFilesApi } from "@/api/caseFiles";
import { profileApi } from "@/api/profile";
import { calculateAge } from "@/utils/helpers";
import type { CaseFile } from "@/types";
import AlertModal from "@/components/AlertModal";

interface SummaryData {
  younger_summary: string[];
  older_summary: string[];
}

const FOLDER_IMAGE = "https://res.cloudinary.com/dhexjuuzd/image/upload/v1720022191/images_8_nwnyck.jpg";

function isValidImageUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  if (url.includes("globenewswire.com/newsroom/ti")) return false;
  return true;
}

export default function CaseDetailsPage() {
  const { countryId, caseFileId } = useParams<{ countryId: string; caseFileId: string }>();
  const { user, token } = useAuth();
  const { userProfile, setUserProfile } = useUserProfile();
  const [caseFile, setCaseFile] = useState<CaseFile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showFullCase, setShowFullCase] = useState(false);
  const [imgSrc, setImgSrc] = useState<string>("");
  const [isAlertModalOpen, setIsAlertModalOpen] = useState(false);

  useEffect(() => {
    if (!user || !token || userProfile) return;
    profileApi
      .getByUid(user.uid, token)
      .then(setUserProfile)
      .catch(() => undefined);
  }, [user, token, userProfile, setUserProfile]);

  useEffect(() => {
    if (!countryId || !caseFileId) return;

    caseFilesApi.getByCountry(Number(countryId)).then((files) => {
      const found = files.find((f) => f.id.toString() === caseFileId);
      if (found) {
        setCaseFile(found);
        setImgSrc(isValidImageUrl(found.photoUrl) ? found.photoUrl : FOLDER_IMAGE);
      } else {
        setError("Case file not found");
      }
    }).catch((err) => setError(err.message));
  }, [countryId, caseFileId]);

  if (error) return <div className="text-red-400 text-center py-12">Error: {error}</div>;
  if (!caseFile) return <div className="text-white min-h-[60vh] flex items-center justify-center text-2xl font-marcellus">Loading...</div>;

  const userAge = userProfile?.dob ? calculateAge(userProfile.dob) : null;

  let parsedYoung: SummaryData = { younger_summary: [], older_summary: [] };
  let parsedOld: SummaryData = { younger_summary: [], older_summary: [] };
  let hasSummaries = false;
  try {
    if (caseFile.summaryYoung) {
      parsedYoung = JSON.parse(caseFile.summaryYoung);
      hasSummaries = true;
    }
    if (caseFile.summaryOld) {
      parsedOld = JSON.parse(caseFile.summaryOld);
      hasSummaries = true;
    }
  } catch {
    // summaries might not be JSON yet
  }

  return (
    <div className="max-w-3xl mx-auto py-8 px-4">
      <h1 className="text-2xl font-marcellus text-navy mb-4">{caseFile.articleTitle}</h1>

      <div className="mb-6">
        <div className="rounded-xl overflow-hidden mb-4">
          <img src={imgSrc} alt="Case" className="w-full h-64 object-cover" onError={() => setImgSrc(FOLDER_IMAGE)} />
        </div>

        <h2 className="text-gold font-marcellus text-lg mb-2">
          {showFullCase ? "Full Case File:" : hasSummaries ? "Case Brief:" : "Case Details:"}
        </h2>

        {showFullCase ? (
          <p className="text-navy leading-relaxed">{caseFile.articleContent}</p>
        ) : hasSummaries ? (
          userAge !== null && userAge >= 15 ? (
            <ul className="text-navy space-y-2 list-disc list-inside">
              {parsedOld.older_summary?.map((sentence, i) => (
                <li key={i}>{sentence}</li>
              ))}
            </ul>
          ) : (
            <ul className="text-navy space-y-2 list-disc list-inside">
              {parsedYoung.younger_summary?.map((sentence, i) => (
                <li key={i}>{sentence}</li>
              ))}
            </ul>
          )
        ) : (
          <p className="text-navy leading-relaxed">{caseFile.articleContent}</p>
        )}
      </div>

      <div className="flex gap-4">
        <button
          onClick={() => setShowFullCase(!showFullCase)}
          className="bg-teal/50 text-white px-4 py-2 rounded-lg hover:bg-teal/70 transition-colors font-marcellus"
        >
          {showFullCase ? "View Case Brief" : "View Full Case File"}
        </button>
        <button
          onClick={() => setIsAlertModalOpen(true)}
          className="bg-gold text-navy font-bold px-4 py-2 rounded-lg hover:bg-gold/80 transition-colors font-marcellus"
        >
          Collect the Evidence
        </button>
      </div>

      <AlertModal
        isOpen={isAlertModalOpen}
        onClose={() => setIsAlertModalOpen(false)}
        countryId={countryId!}
        caseFileArticleId={caseFile.articleId}
      />
    </div>
  );
}
