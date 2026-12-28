type PlaceholderPageProps = {
  title: string;
  summary: string;
};

export function PlaceholderPage({ title, summary }: PlaceholderPageProps) {
  return (
    <section className="rounded-2xl border-4 border-border bg-card p-5 shadow-[4px_4px_0_#5a3344]">
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="mt-3 text-base leading-7 text-muted">{summary}</p>
      <p className="mt-4 text-sm text-muted">
        Placeholder screen for the MVP scaffold. Full pantry, recipe, cooking,
        and profile features come later.
      </p>
    </section>
  );
}
