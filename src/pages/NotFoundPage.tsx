import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
      <h1 className="text-2xl font-marcellus text-gold mb-4">
        Oops, Meow! Nothing here Sherlock!
      </h1>
      <img
        src="https://res.cloudinary.com/dgifdj6nx/image/upload/v1721751689/GlobalAgent-404Cat_xzhr0s.png"
        alt="Detective Cat"
        className="w-48 h-48 mb-4"
      />
      <Link
        to="/"
        className="text-navy hover:text-gold font-marcellus underline"
      >
        Back to Global Agent
      </Link>
    </div>
  );
}
