// Heurísticas de extração de vocabulário pessoal a partir dos relatórios
// anteriores do médico. Puro texto, sem dependências de servidor.

const STOPWORDS = new Set(
  `a o as os um uma uns umas de do da dos das em no na nos nas por para com sem sob sobre entre ao aos à às
   e ou mas que se como quando onde qual quais quanto muito mais menos também já não sim é são foi foram ser
   está estão estava havia há tem têm tinha seu sua seus suas este esta estes estas esse essa esses essas
   aquele aquela isto isso aquilo lhe lhes ele ela eles elas nós vós eu tu me te nos vos pelo pela pelos pelas
   após antes durante desde até então porque pois assim ainda apenas cada todo toda todos todas outro outra
   outros outras mesmo mesma bem mal aqui ali lá dr dra doente relatorio relatório`
    .split(/\s+/)
    .filter(Boolean),
);

const normalizar = (t: string) => t.toLowerCase().normalize("NFC");

/** Extrai os termos mais característicos de um conjunto de textos. */
export function extrairTermos(textos: string[], limite = 60): string[] {
  const contagem = new Map<string, { forma: string; n: number }>();

  for (const texto of textos) {
    const palavras = texto.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) ?? [];
    for (const palavra of palavras) {
      if (palavra.length < 4 && palavra !== palavra.toUpperCase()) continue;
      const chave = normalizar(palavra);
      if (STOPWORDS.has(chave)) continue;
      if (/^\d+$/.test(chave)) continue;
      const actual = contagem.get(chave);
      if (actual) actual.n += 1;
      else contagem.set(chave, { forma: palavra, n: 1 });
    }
  }

  return [...contagem.values()]
    .filter((t) => t.n >= 2)
    .sort((a, b) => b.n - a.n)
    .slice(0, limite)
    .map((t) => t.forma);
}

const semAcentos = (t: string) =>
  normalizar(t).normalize("NFD").replace(/\p{M}/gu, "");

function distancia(a: string, b: string): number {
  const d = Array.from({ length: b.length + 1 }, (_, k) => k);
  for (let i = 1; i <= a.length; i++) {
    let anterior = d[0]!;
    d[0] = i;
    for (let k = 1; k <= b.length; k++) {
      const tmp = d[k]!;
      d[k] = Math.min(d[k]! + 1, d[k - 1]! + 1, anterior + (a[i - 1] === b[k - 1] ? 0 : 1));
      anterior = tmp;
    }
  }
  return d[b.length]!;
}

/**
 * Só aceita um par quando parece um erro de ouvido/ortografia da mesma palavra
 * (ex.: vasocelular→basocelular, elítico→elíptico). Rejeita sinónimos,
 * palavras diferentes e simples mudanças de género/número feitas pela IA.
 */
export function parecidoFoneticamente(de: string, para: string): boolean {
  const a = semAcentos(de);
  const b = semAcentos(para);
  if (a.length < 4 || b.length < 4 || a === b && de === para) return false;
  if (normalizar(de) === normalizar(para)) return false;
  if (Math.abs(a.length - b.length) > 2) return false;
  // Mudança só no fim (esbranquiçado→esbranquiçada, nódulo→nódulos): rejeitar.
  let prefixo = 0;
  while (prefixo < Math.min(a.length, b.length) && a[prefixo] === b[prefixo]) prefixo++;
  if (a !== b && prefixo >= Math.min(a.length, b.length) - 2) return false;
  const semelhanca = 1 - distancia(a, b) / Math.max(a.length, b.length);
  return semelhanca >= 0.75;
}

/**
 * Compara a transcrição original com o texto otimizado pela IA e devolve só
 * os pares palavra→correção em que a IA corrigiu um erro de reconhecimento.
 * Alinhamento por subsequência comum (não por posição) para não emparelhar
 * palavras diferentes quando a frase é reformulada.
 */
export function extrairCorreccoes(antes: string, depois: string, limite = 20) {
  const tokens = (t: string) => t.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) ?? [];
  const a = tokens(antes);
  const b = tokens(depois);
  const n = a.length;
  const m = b.length;
  const lcs = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--)
    for (let k = m - 1; k >= 0; k--)
      lcs[i]![k] =
        normalizar(a[i]!) === normalizar(b[k]!)
          ? lcs[i + 1]![k + 1]! + 1
          : Math.max(lcs[i + 1]![k]!, lcs[i]![k + 1]!);

  const pares: Array<{ de: string; para: string }> = [];
  const vistos = new Set<string>();
  let i = 0;
  let k = 0;
  let gapA: string[] = [];
  let gapB: string[] = [];
  const fecharGap = () => {
    // Só substituições isoladas 1-para-1 entre duas âncoras iguais.
    if (gapA.length === 1 && gapB.length === 1) {
      const de = gapA[0]!;
      const para = gapB[0]!;
      const chave = `${normalizar(de)}→${normalizar(para)}`;
      if (!vistos.has(chave) && parecidoFoneticamente(de, para)) {
        vistos.add(chave);
        pares.push({ de, para });
      }
    }
    gapA = [];
    gapB = [];
  };
  while (i < n || k < m) {
    if (i < n && k < m && normalizar(a[i]!) === normalizar(b[k]!)) {
      fecharGap();
      i++;
      k++;
    } else if (k >= m || (i < n && lcs[i + 1]![k]! >= lcs[i]![k + 1]!)) {
      gapA.push(a[i++]!);
    } else {
      gapB.push(b[k++]!);
    }
  }
  fecharGap();
  return pares.slice(0, limite);
}

/** Limita o tamanho de uma lista de pistas para caber no prompt do STT. */
export function limitarPistas(termos: string[], maxCaracteres = 700): string {
  const saida: string[] = [];
  let total = 0;
  for (const termo of termos) {
    if (total + termo.length + 2 > maxCaracteres) break;
    saida.push(termo);
    total += termo.length + 2;
  }
  return saida.join(", ");
}
