/**
 * Normalização determinística aplicada logo após a transcrição:
 * pontuação ditada → sinais, "N por M" → "N × M", unidades abreviadas.
 * Não altera conteúdo clínico — apenas forma.
 */
const NUM = String.raw`\d+(?:[.,]\d+)?`;

export function normalizarDitado(texto: string): string {
  let t = texto;

  // Números por extenso (0–10) → algarismos, só em contextos clínicos
  const W = String.raw`(?:zero|uma|um|duas|dois|tr[êe]s|quatro|cinco|seis|sete|oito|nove|dez)`;
  const N = String.raw`(?:\d+(?:[.,]\d+)?|${W})`;
  const UNI = String.raw`(?:mil[ií]metros?|mm|cent[ií]metros?|cm|gramas?|g)`;
  const CONT = String.raw`(?:fragmentos?|pe[çc]as?|fusos?|blocos?|cortes?|n[óo]dulos?|les[ãa]o|les[õo]es|quistos?|cassetes?|cassettes?|l[âa]minas?|amostras?)`;
  const ID = String.raw`(?:amostras?|blocos?|fragmentos?|l[âa]minas?|cassetes?|cassettes?|cortes?)`;
  const dig = (w: string) => numero(w);
  const nw = (re: string, f: (...a: string[]) => string) => {
    t = t.replace(new RegExp(re, "gi"), f as never);
  };
  // Decimais falados: "zero vírgula cinco" → 0,5
  nw(String.raw`\b(${N})\s*,?\s+v[ií]rgula\s+(\d+|${W})\b`, (_m, a, b) => `${dig(a)},${dig(b)}`);
  // "0, 5 mm" → "0,5 mm"
  t = t.replace(/\b(\d+),\s+(\d+)(?=\s*(?:mm|cm|g|mil[ií]metros?|cent[ií]metros?|gramas?|por|x|×|vezes)\b)/gi, "$1,$2");
  // Intervalos: "blocos um a três", "de um a três blocos"
  nw(String.raw`\b(${ID})\s+(${N})\s+(a|e)\s+(${N})\b`, (_m, l, a, c, b) => `${l} ${dig(a)} ${c} ${dig(b)}`);
  nw(String.raw`\bde\s+(${N})\s+a\s+(${N})(?=\s+${CONT}\b)`, (_m, a, b) => `de ${dig(a)} a ${dig(b)}`);
  // Dimensões: palavra antes/depois de "por"
  for (let i = 0; i < 3; i++) {
    nw(String.raw`\b(${W})\s+(?=(?:por|x|vezes)\s+${N}\b)`, (_m, a) => `${dig(a)} `);
    nw(String.raw`(\d\s+(?:por|x|vezes)\s+)(${W})\b`, (_m, p, a) => `${p}${dig(a)}`);
  }
  // Antes de unidades e contagens
  nw(String.raw`\b(${W})\s+(?=${UNI}\b)`, (_m, a) => `${dig(a)} `);
  nw(String.raw`\b(${W})\s+(?=${CONT}\b)`, (_m, a) => (/^zero$/i.test(a) ? `${a} ` : `${dig(a)} `));
  // Após identificadores: "amostra dois" → amostra 2
  nw(String.raw`\b(${ID})\s+(${W})\b`, (_m, l, a) => (/^zero$/i.test(a) ? `${l} ${a}` : `${l} ${dig(a)}`));

  // Parêntesis e travessão ditados
  t = t.replace(/[\s]*\b(?:abrir|abre|abrindo)\s+par[êe]ntes[ei]s\b[\s,:;]*/gi, " (");
  t = t.replace(/[\s,]*\b(?:fechar|fecha|fechando)\s+par[êe]ntes[ei]s\b/gi, ") ");
  t = t.replace(/\s*\b(?:tra[çc]o|travess[ãa]o)\b\s*/gi, " - ");

  // Gramas
  t = t.replace(/\b(\d+(?:[.,]\d+)?)\s*gramas?\b/gi, "$1 g");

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
  t = t.replace(/[\s,]*\b(?:novo\s+)?par[aá]grafo\b[\s,.]*/gi, ".\n");
  t = t.replace(/[\s,]*\b(?:mudar\s+de\s+linha|muda\s+de\s+linha|nova\s+linha)\b[\s,]*/gi, "\n");
  t = t.replace(/[\s,]*\bponto\b(?!\s+de\b)[\s,.]*/gi, ". ");
  t = t.replace(/[\s,]*\bv[ií]rgula\b[\s,]*/gi, ", ");

  // Limpeza de espaços e sinais duplicados
  t = t.replace(/[ \t]+([.,;:)])/g, "$1");
  t = t.replace(/\s+([.,;:])/g, "$1");
  t = t.replace(/([.,;:])(?:\s*[.,])+/g, "$1");
  t = t.replace(/[ \t]{2,}/g, " ");
  t = t.replace(/^[\s.,;:]+/, "");
  t = t.replace(/[ \t]*\n[ \t]*/g, "\n");
  t = t.replace(/\n[.,;:\s]*\n/g, "\n");
  // Parêntesis: sem espaços por dentro; fecha o que ficar aberto
  t = t.replace(/\(\s+/g, "(").replace(/\s+\)/g, ")");
  const abertos = (t.match(/\(/g) ?? []).length - (t.match(/\)/g) ?? []).length;
  if (abertos > 0) t = t.replace(/\s*([.]?)\s*$/, ")".repeat(abertos) + "$1");
  // Aspas: sem espaços por dentro; fecha a que ficar aberta
  t = t.replace(/"\s*([^"]*?)\s*"/g, '"$1"');
  if ((t.match(/"/g) ?? []).length % 2 === 1) t = t.replace(/\s*([.]?)\s*$/, '"$1');

  // Maiúscula após ponto e no início
  t = t.replace(/(^|[.]\s+|\n)([a-zà-ÿ])/g, (_m, p, c) => p + c.toUpperCase());

  return t.trim();
}

const NUMEROS: Record<string, number> = {
  zero: 0, um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4,
  cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10,
};

function numero(w: string): string {
  const k = w.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return k in NUMEROS ? String(NUMEROS[k]) : w;
}
