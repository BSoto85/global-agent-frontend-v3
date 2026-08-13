import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Country } from "@/types";
import { countriesApi } from "@/api/countries";

interface AppContextType {
  countries: Country[];
  isHelpModalOpen: boolean;
  toggleHelpModal: () => void;
}

const AppContext = createContext<AppContextType>({
  countries: [],
  isHelpModalOpen: false,
  toggleHelpModal: () => {},
});

export function useApp() {
  return useContext(AppContext);
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [countries, setCountries] = useState<Country[]>([]);
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);

  useEffect(() => {
    countriesApi.getAll().then(setCountries).catch(console.error);
  }, []);

  const toggleHelpModal = () => setIsHelpModalOpen((prev) => !prev);

  return (
    <AppContext.Provider value={{ countries, isHelpModalOpen, toggleHelpModal }}>
      {children}
    </AppContext.Provider>
  );
}
