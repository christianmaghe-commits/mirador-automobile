/**
 * Construit un numéro au format international (+<indicatif><numéro>).
 * Retourne null si le numéro est invalide. Aucun zéro initial n'est supprimé
 * (certains pays, comme la Côte d'Ivoire, l'incluent dans le numéro).
 */
export function normalizePhone(phoneCode: string, input: string): string | null {
  const code = phoneCode.replace(/\D/g, "");
  if (!code) return null;
  let value = input.replace(/[\s.\-()]/g, "");
  if (!/^\+?\d+$/.test(value)) return null;

  if (value.startsWith("+")) {
    value = value.slice(1);
    if (!value.startsWith(code)) return null;
    value = value.slice(code.length);
  } else if (value.startsWith("00" + code)) {
    value = value.slice(2 + code.length);
  }

  if (value.length < 6 || value.length > 12) return null;
  return `+${code}${value}`;
}
