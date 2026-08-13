import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import HelpModal from "@/components/HelpModal";

export default function CountriesPage() {
  const { countries, isHelpModalOpen, toggleHelpModal } = useApp();
  const [selectedCountryId, setSelectedCountryId] = useState<number | null>(null);
  const navigate = useNavigate();

  function handleCountryClick(countryId: number) {
    setSelectedCountryId(countryId);
    navigate(`/countries/${countryId}/casefiles`);
  }

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="flex items-center gap-4 mb-8">
        <img
          src="https://res.cloudinary.com/dhexjuuzd/image/upload/v1722612674/GlobalAgent-CropGirlAgentBack_1_sw5bpj.png"
          alt="Detective"
          className="w-20 h-20 hidden mobile:block"
        />
        <div className="bg-teal/30 rounded-xl p-3 text-teal-light font-marcellus">
          Select a country and start your investigation!
        </div>
      </div>

      <h1 className="text-2xl font-marcellus text-gold text-center mb-8">
        Where Should We Investigate Today?
      </h1>

      <div className="grid grid-cols-1 mobile:grid-cols-3 gap-6">
        {countries.map((country) => (
          <button
            key={country.id}
            onClick={() => handleCountryClick(country.id)}
            className={`bg-navy/60 rounded-xl p-6 border-2 transition-all hover:border-gold hover:scale-105 ${
              selectedCountryId === country.id ? "border-gold" : "border-teal/30"
            }`}
          >
            <h2 className="text-lg font-marcellus text-white mb-3">{country.name}</h2>
            <img
              src={country.silhouette}
              alt={`${country.name} silhouette`}
              className="w-full h-32 object-contain"
            />
          </button>
        ))}
      </div>

      <div className="text-center mt-8">
        <button
          onClick={toggleHelpModal}
          className="text-gold font-marcellus hover:underline"
        >
          How to Play
        </button>
      </div>

      <HelpModal isOpen={isHelpModalOpen} onClose={toggleHelpModal} />
    </div>
  );
}
