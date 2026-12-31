import { createClient, getAuthenticatedUser } from "@/lib/supabase/server";
import { parseQuestBoard, parseQuests, type QuestBoard } from "./board";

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

/** The quests everyone gets, for someone who hasn't signed in. */
export async function loadQuestList() {
  const supabase = await createClient();
  if (!supabase) return null;
  const { data, error } = await supabase.rpc("quest_list");
  return error ? null : parseQuests(data);
}
