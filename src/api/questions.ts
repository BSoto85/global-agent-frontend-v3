import { api } from "./client";
import type { Question } from "@/types";

export const questionsApi = {
  getYoungerByCaseFileId: (caseFileId: number) =>
    api.get<Question[]>(`/api/younger_questions/${caseFileId}`),

  getOlderByCaseFileId: (caseFileId: number) =>
    api.get<Question[]>(`/api/older_questions/${caseFileId}`),

  getOlderByArticleId: (articleId: number) =>
    api.get<Question[]>(`/api/older_questions/by-article/${articleId}`),
};
