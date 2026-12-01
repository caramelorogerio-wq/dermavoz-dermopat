export type SubstituicaoAprendida = {
  termo: string;
  correcao_de: string | null;
};

const escaparRegex = (texto: string) => texto.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Só substitui variantes explicitamente registadas; nunca adivinha termos. */
export function aplicarCorreccoesDitado(
  texto: string,
  termos: readonly SubstituicaoAprendida[],
  activa: boolean,
): { texto: string; substituicoes: number } {
  if (!activa) return { texto, substituicoes: 0 };

  const variantes = new Map<string, { de: string; para: string }>();
  for (const termo of termos) {
    const de = termo.correcao_de?.trim().normalize("NFC");
    const para = termo.termo.trim().normalize("NFC");
    if (!de || !para || de.toLocaleLowerCase("pt-PT") === para.toLocaleLowerCase("pt-PT")) continue;
    const chave = de.replace(/\s+/g, " ").toLocaleLowerCase("pt-PT");
    // A lista vem ordenada por frequência: a primeira variante prevalece.
    if (!variantes.has(chave)) variantes.set(chave, { de, para });
  }
  if (variantes.size === 0) return { texto, substituicoes: 0 };

  const alternativas = [...variantes.values()]
    .sort((a, b) => b.de.length - a.de.length)
    .map(({ de }) => de.split(/\s+/).map(escaparRegex).join("\\s+"));
  const regra = new RegExp(
    `(?<![\\p{L}\\p{N}\\p{M}_])(?:${alternativas.join("|")})(?![\\p{L}\\p{N}\\p{M}_])`,
    "giu",
  );
  let substituicoes = 0;
  const corrigido = texto.normalize("NFC").replace(regra, (ouvido) => {
    const variante = variantes.get(ouvido.replace(/\s+/g, " ").toLocaleLowerCase("pt-PT"));
    if (!variante) return ouvido;
    substituicoes += 1;
    // Uma só passagem impede substituições em cadeia sobre o texto corrigido.
    return variante.para;
  });
  return { texto: corrigido, substituicoes };
}