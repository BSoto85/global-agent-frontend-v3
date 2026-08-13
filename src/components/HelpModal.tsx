interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function HelpModal({ isOpen, onClose }: HelpModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-navy rounded-xl p-6 max-w-md w-full border border-teal/30 relative">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-teal-light hover:text-gold text-xl"
        >
          X
        </button>
        <h2 className="text-gold text-xl font-marcellus mb-4">How to Play</h2>
        <ul className="text-teal-light space-y-2 list-disc list-inside">
          <li>Pick a Country: Choose where you want to investigate</li>
          <li>Select Your Case: Pick an interesting case file</li>
          <li>Read the Case Brief: Get the scoop on the news story, check out the full article if you want.</li>
          <li>Answer Questions</li>
          <li>See How You Did</li>
          <li>What's Next? Try again, pick a new case, or change countries</li>
          <li>Ready to solve some cases? Click "Begin Investigation" and go get 'em, detective!</li>
        </ul>
      </div>
    </div>
  );
}
