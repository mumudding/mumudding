import { Router } from "express";

import { insertFeedback } from "../../db/queries/feedbacks.js";
import { HttpError } from "../../lib/http-error.js";
import { asObject, nullableString, stringList } from "../../lib/validate.js";

const MAX_OPTIONS = 10;
const OPTION_MAX_LENGTH = 100;
const ETC_MAX_LENGTH = 300;

export const feedbacksRouter = Router();

feedbacksRouter.post("/", async (req, res) => {
  const body = asObject(req.body);
  const limits = { maxItems: MAX_OPTIONS, maxLength: OPTION_MAX_LENGTH };
  const badOptions = stringList(body.badOptions, "badOptions", limits);
  const goodOptions = stringList(body.goodOptions, "goodOptions", limits);
  if (badOptions.length + goodOptions.length === 0) {
    throw new HttpError(400, "선택지를 하나 이상 골라 주세요.");
  }

  const saved = await insertFeedback({
    badOptions,
    goodOptions,
    badEtc: nullableString(body, "badEtc", ETC_MAX_LENGTH),
    goodEtc: nullableString(body, "goodEtc", ETC_MAX_LENGTH),
  });

  res.status(201).json(saved);
});
