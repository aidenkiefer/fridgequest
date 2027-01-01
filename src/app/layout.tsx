import type { Metadata, Viewport } from "next";
import { Jersey_10, Nunito } from "next/font/google";
import { AppShell } from "@/components/app-shell";
import { RegisterWorker } from "@/components/notifications/register-worker";
import { PointerFocus } from "@/components/pointer-focus";
import { SoundProvider } from "@/components/sound/sound-provider";
import "./globals.css";
import "./pixel-frame.css";
import "./help.css";
import "./tablet.css";

const sans = Nunito({
  variable: "--font-body",
  subsets: ["latin"],
});

const pixel = Jersey_10({
  variable: "--font-display",
  weight: "400",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FridgeQuest",
  description:
    "Mobile-first kitchen companion for tracking ingredients and cooking at home.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#fff8e4",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${pixel.variable} h-full`}
    >
      <body className="min-h-full flex flex-col">
        <RegisterWorker />
        <PointerFocus />
        <SoundProvider>
          <AppShell>{children}</AppShell>
        </SoundProvider>
      </body>
    </html>
  );
}
