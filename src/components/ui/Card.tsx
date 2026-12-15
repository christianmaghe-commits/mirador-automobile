export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-card border border-steel-100 bg-white p-5 shadow-sm ${className}`}>{children}</div>
  );
}

export function Badge({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "brand" | "success" }) {
  const tones = {
    neutral: "bg-steel-100 text-graphite-700",
    brand: "bg-brand-500/10 text-brand-600",
    success: "bg-success-500/10 text-success-500",
  };
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}>{children}</span>;
}
