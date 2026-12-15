export function formatAmount(amount: number | string, symbol: string): string {
  const n = typeof amount === "string" ? Number(amount) : amount;
  return `${new Intl.NumberFormat("fr-FR").format(n).replace(/\u202f/g, " ")} ${symbol}`;
}

export const LEVEL_LABELS: Record<string, string> = {
  beginner: "Débutant",
  intermediate: "Intermédiaire",
  professional: "Professionnel",
};

export const MODE_LABELS: Record<string, string> = {
  online: "En ligne",
  onsite: "Présentiel",
  hybrid: "Hybride",
};

export const STATUS_LABELS: Record<string, string> = {
  draft: "Brouillon",
  open: "Inscriptions ouvertes",
  full: "Complet",
  in_progress: "En cours",
  completed: "Terminée",
  cancelled: "Annulée",
};
