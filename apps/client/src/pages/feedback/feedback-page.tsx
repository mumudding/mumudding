import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";

import { PATH } from "@/routers/path";
import {
  type CreateFeedbackBody,
  FEEDBACK_MUTATION_OPTIONS,
} from "@/shared/apis/feedbacks/postFeedback";

import FeedbackForm from "./components/feedback-form/feedback-form";
import { ETC_OPTION, type FeedbackValues } from "./feedback-options";

function toFeedbackBody({ selected, etc }: FeedbackValues): CreateFeedbackBody {
  const etcOf = (group: "bad" | "good") =>
    selected[group].includes(ETC_OPTION) ? etc[group].trim() || null : null;
  return {
    badOptions: selected.bad,
    goodOptions: selected.good,
    badEtc: etcOf("bad"),
    goodEtc: etcOf("good"),
  };
}

const FeedbackPage = () => {
  const navigate = useNavigate();
  const { mutateAsync } = useMutation(FEEDBACK_MUTATION_OPTIONS.CREATE());

  return (
    <FeedbackForm
      onSubmit={(values) => mutateAsync(toFeedbackBody(values))}
      onExit={() => navigate(PATH.HOME)}
    />
  );
};

export default FeedbackPage;
