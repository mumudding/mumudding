import { db } from "../client.js";
import { feedbacks } from "../schema.js";

export type FeedbackInput = Pick<
  typeof feedbacks.$inferInsert,
  "badOptions" | "goodOptions" | "badEtc" | "goodEtc"
>;

export async function insertFeedback(input: FeedbackInput) {
  const [saved] = await db
    .insert(feedbacks)
    .values(input)
    .returning({ id: feedbacks.id, createdAt: feedbacks.createdAt });
  if (!saved) {
    throw new Error("feedback insert returned no row");
  }
  return saved;
}
