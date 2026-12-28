import { getAuthenticatedUser } from "@/lib/supabase/server";
import { parseQuestBoard, type QuestBoard } from "./board";

export async function loadQuestBoard(
  timeZone = "UTC",
): Promise<QuestBoard | null> {
  const account = await getAuthenticatedUser();
  if (!account) return null;
  const { data, error } = await account.supabase.rpc("quest_board", {
    p_time_zone: timeZone,
  });
  if (error) return null;
  return parseQuestBoard(data);
}
