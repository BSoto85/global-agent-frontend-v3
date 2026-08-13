import { useRef, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUser, faBars, faXmark } from "@fortawesome/free-solid-svg-icons";
import { useAuth } from "@/context/AuthContext";
import globalAgentLogo from "@/assets/globalAgentTransparent.png";

export default function NavBar() {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const sidebarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (sidebarRef.current && !sidebarRef.current.contains(e.target as Node)) {
        setSidebarOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const profilePath = user ? `/profile/${user.uid}` : "/login";
  const investigatePath = user ? "/countries" : "/login";

  return (
    <>
      <nav className="sticky top-0 z-50 bg-navy shadow-lg">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-3">
            <img src={globalAgentLogo} alt="Global Agent" className="h-12 w-auto" />
            <span className="text-gold font-marcellus text-xl font-bold tracking-wide">
              GLOBAL AGENT
            </span>
          </Link>

          <section className="hidden mobile:flex items-center gap-6">
            <Link to={investigatePath} className="text-teal-light hover:text-gold transition-colors font-marcellus">
              Investigate
            </Link>
            <Link to="/leaderboard" className="text-teal-light hover:text-gold transition-colors font-marcellus">
              Leaderboard
            </Link>
            <Link to="/about" className="text-teal-light hover:text-gold transition-colors font-marcellus">
              About Us
            </Link>
            <Link to={profilePath}>
              <FontAwesomeIcon icon={faUser} size="lg" className="text-teal-light hover:text-gold" />
            </Link>
          </section>

          <section className="mobile:hidden">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-teal-light">
              <FontAwesomeIcon icon={faBars} size="xl" />
            </button>
          </section>
        </div>
      </nav>

      <div
        ref={sidebarRef}
        className={`fixed top-0 right-0 h-full w-64 bg-navy z-50 transform transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="p-4 flex justify-between items-center border-b border-teal">
          <h5 className="text-gold font-marcellus text-lg">Menu</h5>
          <button onClick={() => setSidebarOpen(false)} className="text-teal-light">
            <FontAwesomeIcon icon={faXmark} size="lg" />
          </button>
        </div>
        <ul className="flex flex-col items-center gap-6 pt-8">
          <li>
            <Link to="/" className="text-teal-light hover:text-gold text-lg font-marcellus" onClick={() => setSidebarOpen(false)}>
              Home
            </Link>
          </li>
          <li>
            <Link to={investigatePath} className="text-teal-light hover:text-gold text-lg font-marcellus" onClick={() => setSidebarOpen(false)}>
              Investigate
            </Link>
          </li>
          <li>
            <Link to="/leaderboard" className="text-teal-light hover:text-gold text-lg font-marcellus" onClick={() => setSidebarOpen(false)}>
              Leaderboard
            </Link>
          </li>
          <li>
            <Link to="/about" className="text-teal-light hover:text-gold text-lg font-marcellus" onClick={() => setSidebarOpen(false)}>
              About Us
            </Link>
          </li>
          <li>
            <Link to={profilePath} className="text-teal-light hover:text-gold text-lg font-marcellus" onClick={() => setSidebarOpen(false)}>
              Profile
            </Link>
          </li>
        </ul>
      </div>

      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-40" onClick={() => setSidebarOpen(false)} />
      )}
    </>
  );
}
