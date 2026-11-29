/**
 * Normalização determinística aplicada logo após a transcrição:
 * pontuação ditada → sinais, "N por M" → "N × M", unidades abreviadas.
 * Não altera conteúdo clínico — apenas forma.
 */
const NUM = String.raw`\d+(?:[.,]\d+)?`;

export function normalizarDitado(texto: string): string {
  let t = texto;

  // "um"/"uma" → 1 antes de unidades, dimensões e contagens clínicas
  const UNI = String.raw`(?:mil[ií]metros?|mm|cent[ií]metros?|cm)`;
  const CONT = String.raw`(?:fragmentos?|pe[çc]as?|fusos?|blocos?|cortes?|n[óo]dulos?|les[ãa]o|les[õo]es|quistos?|cassetes?|l[âa]minas?)`;
  t = t.replace(new RegExp(String.raw`\b(um|uma)\s+(?=${UNI}\b)`, "gi"), "1 ");
  t = t.replace(new RegExp(String.raw`\b(um|uma)\s+(?=(?:por|x|vezes)\s+(?:\d|um\b|uma\b))`, "gi"), "1 ");
  t = t.replace(new RegExp(String.raw`(\d\s+(?:por|x|vezes)\s+)(?:um|uma)\b`, "gi"), "$11");
  t = t.replace(new RegExp(String.raw`\b(um|uma)\s+(?=${CONT}\b)`, "gi"), "1 ");
  t = t.replace(/\b(amostra|bloco|fragmento|l[âa]mina)\s+(?:um|uma)\b/gi, "$1 1");

  // Aspas ditadas
  t = t.replace(/[\s]*\b(?:abrir|abre|abrindo)\s+aspas\b[\s,:;]*/gi, ' "');
  t = t.replace(/[\s,]*\b(?:fechar|fecha|fechando)\s+aspas\b/gi, '" ');

  // Unidades
  t = t.replace(/\b(\d+(?:[.,]\d+)?)\s*(?:mil[ií]metros?)\b/gi, "$1 mm");
  t = t.replace(/\b(\d+(?:[.,]\d+)?)\s*(?:cent[ií]metros?)\b/gi, "$1 cm");
  t = t.replace(/\bmil[ií]metros?\b/gi, "mm");
  t = t.replace(/\bcent[ií]metros?\b/gi, "cm");

  // Dimensões: "27 por 10 por 8" / "27 x 10"
  const dim = new RegExp(`(${NUM})\\s+(?:por|x|vezes)\\s+(?=${NUM})`, "gi");
  for (let i = 0; i < 3; i++) t = t.replace(dim, "$1 × ");

  // Pontuação ditada (evita "dois pontos de sutura")
  t = t.replace(/[\s,]*\bponto e v[ií]rgula\b[\s,]*/gi, "; ");
  t = t.replace(/[\s,]*\bdois pontos\b(?!\s+de\b)[\s,]*/gi, ": ");
  t = t.replace(/[\s,]*\bponto final\b[\s,.]*/gi, ". ");
  t = t.replace(/[\s,]*\bpar[aá]grafo\b[\s,.]*/gi, ".\n");
  t = t.replace(/[\s,]*\bponto\b(?!\s+de\b)[\s,.]*/gi, ". ");
  t = t.replace(/[\s,]*\bv[ií]rgula\b[\s,]*/gi, ", ");

  // Limpeza de espaços e sinais duplicados
  t = t.replace(/\s+([.,;:])/g, "$1");
  t = t.replace(/([.,;:])(?:\s*[.,])+/g, "$1");
  t = t.replace(/[ \t]{2,}/g, " ");
  t = t.replace(/^[\s.,;:]+/, "");
  // Aspas: sem espaços por dentro; fecha a que ficar aberta
  t = t.replace(/"\s*([^"]*?)\s*"/g, '"$1"');
  if ((t.match(/"/g) ?? []).length % 2 === 1) t = t.replace(/\s*([.]?)\s*$/, '"$1');

  // Maiúscula após ponto e no início
  t = t.replace(/(^|[.]\s+|\n)([a-zà-ÿ])/g, (_m, p, c) => p + c.toUpperCase());

  return t.trim();
}
