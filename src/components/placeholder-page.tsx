import Link from "next/link";
import { destinations } from "@/components/app-shell";

type PlaceholderPageProps = {
  title: string;
  summary: string;
};

export function PlaceholderPage({ title, summary }: PlaceholderPageProps) {
  const destination = destinations.find((item) => item.label === title);

  return (
    <section className="kitchen-placeholder kitchen-card pixel-frame">
      {destination && <div className="kitchen-art">{destination.icon}</div>}
      <h1>{title}</h1>
      <p>{summary}</p>
      <Link href="/" className="kitchen-button pixel-frame">Back to kitchen</Link>
    </section>
  );
}
