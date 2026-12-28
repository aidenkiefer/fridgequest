export const reportReasons = [
  { value: "harassment", label: "Harassment or threats" },
  { value: "privacy", label: "Personal information or privacy" },
  { value: "spam", label: "Spam" },
  { value: "inappropriate", label: "Inappropriate content" },
  { value: "other", label: "Something else" },
] as const;

export type ReportKind = "profile" | "photo" | "comment";
export type ModerationFeedback = {
  status: "error" | "success";
  message: string;
};
