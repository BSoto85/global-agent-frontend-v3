import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { caseFilesApi } from "@/api/caseFiles";
import type { CaseFile } from "@/types";

const backgroundImageMap: Record<string, string> = {
  "1": 'url("https://res.cloudinary.com/dnqfg86zq/image/upload/v1723474354/bhs4wnqt42myqxsl1tui.jpg")',
  "2": 'url("https://res.cloudinary.com/dhexjuuzd/image/upload/v1722797241/HD-wallpaper-mexican-flag-silk-flag-of-mexico-flags-mexico-flag_or0zkq.jpg")',
  "3": 'url("https://res.cloudinary.com/dhexjuuzd/image/upload/v1722797732/HD-wallpaper-flag-of-germany-german-flag-german-flag-germany_nael9v.jpg")',
  "4": 'url("https://res.cloudinary.com/dnqfg86zq/image/upload/v1723474354/bhs4wnqt42myqxsl1tui.jpg")',
  "5": 'url("https://res.cloudinary.com/dnqfg86zq/image/upload/v1723474354/bhs4wnqt42myqxsl1tui.jpg")',
  "6": 'url("https://res.cloudinary.com/dnqfg86zq/image/upload/v1723474354/bhs4wnqt42myqxsl1tui.jpg")',
  "7": 'url("https://res.cloudinary.com/dnqfg86zq/image/upload/v1723474354/bhs4wnqt42myqxsl1tui.jpg")',
};

export default function CaseFilesPage() {
  const { countryId } = useParams<{ countryId: string }>();
  const { countries } = useApp();
  const [caseFiles, setCaseFiles] = useState<CaseFile[]>([]);
  const [error, setError] = useState<string | null>(null);

  const country = countries.find((c) => c.id.toString() === countryId);

  useEffect(() => {
    if (!countryId) return;
    caseFilesApi
      .getByCountry(Number(countryId))
      .then(setCaseFiles)
      .catch((err) => setError(err.message));
  }, [countryId]);

  if (error) return <div className="text-red-400 text-center py-12">Error: {error}</div>;

  const imageUrl = "https://res.cloudinary.com/dhexjuuzd/image/upload/v1720022191/images_8_nwnyck.jpg";

  return (
    <div
      className="min-h-screen bg-cover bg-center"
      style={{ backgroundImage: backgroundImageMap[countryId || ""] || "none" }}
    >
      <div className="max-w-4xl mx-auto py-8 px-4">
        <div className="flex items-center gap-4 mb-6">
          <h1 className="text-2xl font-marcellus text-white">Case Files: {country?.name}</h1>
          {country && <img src={country.flag} alt={`${country.name} flag`} className="w-12 h-8" />}
        </div>

        <div className="flex items-center gap-4 mb-8">
          <img
            src="https://res.cloudinary.com/dhexjuuzd/image/upload/v1722612674/GlobalAgent-CropGirlAgentBack_1_sw5bpj.png"
            alt="Detective"
            className="w-16 h-16 hidden mobile:block"
          />
          <div className="bg-teal/30 rounded-xl p-3 text-teal-light font-marcellus text-sm">
            Select a case and start your investigation!
          </div>
        </div>

        <div className="grid grid-cols-1 mobile:grid-cols-2 gap-6">
          {caseFiles.map((cf) => (
            <Link
              key={cf.id}
              to={`/countries/${countryId}/case_files/${cf.id}`}
              className="bg-navy/80 rounded-xl p-4 border border-teal/30 hover:border-gold transition-all hover:scale-[1.02]"
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <p className="text-gold text-sm font-courier">Case #{cf.articleId}</p>
                <p className="text-teal-light text-xs font-courier">{cf.publishDate}</p>
              </div>
              <img src={imageUrl} alt={cf.articleTitle} className="w-full h-32 object-cover rounded-lg mb-2" />
              <h2 className="text-white font-marcellus text-sm">
                {cf.articleTitle.length > 75
                  ? cf.articleTitle.substring(0, 75) + "..."
                  : cf.articleTitle}
              </h2>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
