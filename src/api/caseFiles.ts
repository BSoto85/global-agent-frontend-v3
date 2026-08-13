import { api } from "./client";
import type { CaseFile } from "@/types";

export const caseFilesApi = {
  getByCountry: (countryId: number) =>
    api.get<CaseFile[]>(`/api/case_files/${countryId}`),
};
