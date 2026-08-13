import { api } from "./client";
import type { Country } from "@/types";

export const countriesApi = {
  getAll: () => api.get<Country[]>("/api/countries"),
};
