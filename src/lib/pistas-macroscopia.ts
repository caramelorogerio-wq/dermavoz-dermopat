// Pistas de grafia, não instruções para acrescentar conteúdo ao áudio.
export const TERMOS_MACROSCOPIA = [
  "fragmento fusiforme", "fuso cutâneo", "elipse cutânea", "fragmento losângico",
  "biópsia punch", "biópsia incisional", "biópsia excisional", "shaving",
  "peça de excisão", "retalho cutâneo", "séssil", "polipoide", "pedunculado",
  "milímetros", "centímetros", "diâmetro", "comprimento", "largura", "espessura",
  "superfície epidérmica", "face profunda", "margens cirúrgicas", "margem periférica",
  "margem lateral", "margem profunda", "lesão pigmentada", "mácula", "pápula",
  "placa", "nódulo ulcerado", "crosta", "limites imprecisos", "mal delimitada",
  "acastanhada", "enegrecida", "acinzentada", "esbranquiçada", "eritematosa",
  "homogénea", "heterogénea", "ao corte", "consistência firme", "consistência elástica",
  "epiderme", "derme", "tecido celular subcutâneo", "hipoderme", "fio de sutura",
  "fio longo", "fio curto", "tinta da china", "cortes seriados", "cortes longitudinais",
  "seccionado transversalmente", "bisseccionado", "inclusão total", "reserva", "cassete", "bloco",
] as const;

const CONTEXTO = "Ditado de macroscopia dermatopatológica em português europeu. Pistas de grafia: ";
export const LIMITE_PISTAS = 1200;

/** Mantém a base fixa e acrescenta pistas pessoais inteiras no espaço disponível. */
export function construirPistasMacroscopia(pistasPessoais = ""): string {
  const termos: string[] = [...TERMOS_MACROSCOPIA];
  const vistos = new Set(termos.map((termo) => termo.toLocaleLowerCase("pt-PT")));
  let resultado = CONTEXTO + termos.join(", ");

  for (const candidato of pistasPessoais.split(",")) {
    const termo = candidato.trim().normalize("NFC");
    const chave = termo.toLocaleLowerCase("pt-PT");
    if (!termo || vistos.has(chave)) continue;
    if (resultado.length + 2 + termo.length > LIMITE_PISTAS) continue;
    resultado += `, ${termo}`;
    vistos.add(chave);
  }
  return resultado;
}