// Aceita exatamente 1 emoji. Vazio vira a patinha 🐾. Qualquer outra coisa é recusada (null).
export function lerEmoji(texto: string): string | null {
  const t = texto.trim();
  if (!t) return "🐾";
  const letras = [...new Intl.Segmenter("pt-BR", { granularity: "grapheme" }).segment(t)];
  if (letras.length !== 1) return null;
  return /\p{Extended_Pictographic}/u.test(t) ? t : null;
}
