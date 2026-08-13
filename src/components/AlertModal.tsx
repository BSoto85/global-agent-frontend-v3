import { Link } from "react-router-dom";

interface AlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  countryId: string;
  caseFileArticleId: number;
}

export default function AlertModal({ isOpen, onClose, countryId, caseFileArticleId }: AlertModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-navy rounded-xl p-6 max-w-md w-full border border-teal/30">
        <h2 className="text-gold text-xl font-marcellus mb-4">Read the Case File?</h2>
        <ul className="text-teal-light space-y-2 mb-6 list-disc list-inside">
          <li>Have you reviewed the details of the case?</li>
          <li>You won't be able to go back once you start collecting evidence.</li>
        </ul>
        <div className="flex flex-col gap-3">
          <Link
            to={`/countries/${countryId}/case_files/${caseFileArticleId}/questions`}
            className="bg-gold text-navy font-bold py-2 px-4 rounded-lg text-center hover:bg-gold/80 transition-colors"
          >
            Collect Evidence
          </Link>
          <button
            onClick={onClose}
            className="bg-teal/50 text-teal-light py-2 px-4 rounded-lg hover:bg-teal/70 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
