/**
 * Normalização determinística aplicada logo após a transcrição:
 * pontuação ditada → sinais, "N por M" → "N × M", unidades abreviadas.
 * Não altera conteúdo clínico — apenas forma.
 */
const NUM = String.raw`\d+(?:[.,]\d+)?`;

const UNIDADES: Record<string, number> = {
  zero: 0, um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5,
  seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12, treze: 13,
  catorze: 14, quatorze: 14, quinze: 15, dezasseis: 16, dezesseis: 16,
  dezassete: 17, dezessete: 17, dezoito: 18, dezanove: 19, dezenove: 19,
  vinte: 20, trinta: 30, quarenta: 40, cinquenta: 50,
};

function numeroExtenso(frase: string): number {
  return frase
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .split(/\s+e\s+|\s+/)
    .reduce((soma, p) => soma + (UNIDADES[p] ?? 0), 0);
}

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

  // Números por extenso → algarismos, só em contexto clínico
  // (antes/depois de "por", unidades, contagens, traço ou numeração "1-").
  const NW = String.raw`(?:(?:vinte|trinta|quarenta|cinquenta)(?:\s+e\s+(?:um|uma|dois|duas|tr[êe]s|quatro|cinco|seis|sete|oito|nove))?|zero|um|uma|dois|duas|tr[êe]s|quatro|cinco|seis|sete|oito|nove|dez|onze|doze|treze|catorze|quatorze|quinze|dezasseis|dezesseis|dezassete|dezessete|dezoito|dezanove|dezenove)`;
  // Pausas do transcritor não impedem a numeração: "dois, traço".
  t = t.replace(new RegExp(String.raw`\b(${NW})\b(?=[\s,]+(?:tra[çc]os?|trav[ée]ss[ãa]o|h[íi]fen)\b)`, "gi"), (n) => String(numeroExtenso(n)));
  const ctxDepois = String.raw`(?=\s*(?:-|\s(?:por|x|vezes|tra[çc]os?|trav[ée]ss[ãa]o|h[íi]fen)\b|\s+${UNI}\b|\s+${CONT}\b|\s+(?:gramas?|g)\b))`;
  t = t.replace(new RegExp(String.raw`\b(${NW})\b${ctxDepois}`, "gi"), (m) => String(numeroExtenso(m)));
  t = t.replace(new RegExp(String.raw`(\d\s*(?:por|x|vezes|×)\s*)(${NW})\b`, "gi"), (_m, a, n) => a + numeroExtenso(n));
  t = t.replace(new RegExp(String.raw`(\d\s*(?:por|x|vezes|×)\s*)(${NW})\b`, "gi"), (_m, a, n) => a + numeroExtenso(n));
  t = t.replace(new RegExp(String.raw`\b(amostra|bloco|fragmento|l[âa]mina|frasco|cassete|n[úu]mero)\s+(${NW})\b`, "gi"), (_m, a, n) => `${a} ${numeroExtenso(n)}`);

  // Traço ditado: "1 traço" → "1-"; restantes → " - "
  t = t.replace(/(\d)\s*,?\s*\b(?:tra[çc]os?|trav[ée]ss[ãa]o|h[íi]fen)\b[\s,]*/gi, "$1- ");
  t = t.replace(/[\s,]*\b(?:tra[çc]os?|trav[ée]ss[ãa]o|h[íi]fen)\b[\s,]*/gi, " - ");
  t = t.replace(/(^|\n|[.]\s+)(\d+)\s+-\s+/g, "$1$2- ");

  // Aspas ditadas
  t = t.replace(/[\s,]*\b(?:abrir|abre|abrindo|abra|abro|abri)\s+(?:as\s+)?aspas\b[\s,.:;]*/gi, ' "');
  t = t.replace(/[\s,.]*\b(?:(?:fechar|fecha|fechando|feche|fecho|fechei)\s+(?:as\s+)?aspas|charraspas)\b/gi, '" ');
  t = t.replace(/[\s,]*\b(?:entre\s+)?aspas\b[\s,]*/gi, ' " ');

  // Só identifica o número repetido num título após uma numeração explícita.
  // Não adivinha números em citações nem insere traços em texto clínico livre.
  t = t.replace(
    new RegExp(String.raw`(^|\n|\.\s+)(\d+)-\s*"\s*(${NW}|\d+)\s*,\s*([^"\n]+)"\s*-\s*([a-zà-ÿ])`, "gi"),
    (original, inicio: string, numero: string, repetido: string, titulo: string, letra: string) => {
      const valor = /^\d+$/.test(repetido) ? Number(repetido) : numeroExtenso(repetido);
      if (valor !== Number(numero)) return original;
      return `${inicio}${numero}- "${valor}- ${titulo.trim()}" - ${letra.toUpperCase()}`;
    },
  );
  t = t.replace(/("\s*-\s*)([a-zà-ÿ])/gi, (_m, prefixo: string, letra: string) => prefixo + letra.toUpperCase());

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

  // Maiúscula a seguir à numeração "1- "
  t = t.replace(/(^|\n|[.]\s+)(\d+- )([a-zà-ÿ])/g, (_m, p, n, c) => p + n + c.toUpperCase());

  return t.trim();
}
