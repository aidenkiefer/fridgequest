import { io } from "next/cache";
import { getVapidPublicKey } from "@/lib/notifications/vapid";

export async function GET() {
  await io();
  const publicKey = getVapidPublicKey();
  return Response.json({
    configured: Boolean(publicKey && process.env.VAPID_PRIVATE_KEY?.trim()),
    publicKey,
  });
}
