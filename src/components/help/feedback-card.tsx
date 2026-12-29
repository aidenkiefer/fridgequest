import type { FeedbackLink } from "@/lib/help/feedback-link";

export function FeedbackCard({ link }: { link: FeedbackLink }) {
  return (
    <section className="kitchen-help-feedback kitchen-card pixel-frame" aria-labelledby="feedback-title">
      <h2 id="feedback-title">Beta feedback</h2>
      <p>
        Tell us what broke or felt confusing. This button opens <strong>{link.host}</strong>, a
        website outside FridgeQuest, in a new tab.
      </p>
      <p id="feedback-privacy">
        You choose what to write and send there. The link adds nothing about your account, pantry,
        recipes, or photos.
      </p>
      <a
        className="kitchen-button pixel-frame"
        href={link.href}
        target="_blank"
        rel="noopener noreferrer"
        aria-describedby="feedback-privacy"
      >
        Send feedback
      </a>
    </section>
  );
}
