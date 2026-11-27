import { mutationOptions } from "@tanstack/react-query";

import { ENDPOINT } from "../constants/end-point";
import { apiFetch } from "../instance";

export interface CreateFeedbackBody {
  badOptions: string[];
  goodOptions: string[];
  badEtc: string | null;
  goodEtc: string | null;
}

export const FEEDBACK_MUTATION_OPTIONS = {
  CREATE: () =>
    mutationOptions({
      mutationFn: (body: CreateFeedbackBody) =>
        apiFetch.post(ENDPOINT.FEEDBACKS, body),
    }),
};
