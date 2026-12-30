import { cache } from "react";
import { io } from "next/cache";
import { kitchenCalendarDay } from "@/lib/profile/insights";
import { getAuthenticatedUser } from "@/lib/supabase/server";

/** The home sections load separately but share one account check per request. */
export const homeAccount = cache(async () => {
  await io();
  return getAuthenticatedUser();
});

/**
 * The time zone saved with the cook's rewards, and today's date there. Null until
 * their first quest board, which saves the zone for good, so never guess it here.
 */
export const homeCalendar = cache(async () => {
  const account = await homeAccount();
  if (!account) return null;
  const { data: timeZone, error } = await account.supabase.rpc("crumb_calendar");
  if (error) throw error;
  const today = timeZone ? kitchenCalendarDay(new Date(), timeZone) : null;
  return timeZone && today ? { timeZone, today } : null;
});
