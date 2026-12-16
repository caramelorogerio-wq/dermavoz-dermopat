/** Pista de forma, sem nomes, localizações ou conteúdo clínico de exemplo. */
const PISTA_IDENTIFICACAO = 'Preservar a identificação ditada no início de cada amostra, incluindo números, traços e aspas, mesmo com pausas ou repetições. Formato: N- "N- título ditado" - descrição ditada. «Traços» significa traço; «charraspas» significa fechar aspas. Não inventar títulos nem conteúdo.';

export function pistasComIdentificacao(pistas?: string): string {
  const pessoais = pistas?.trim() ?? "";
  const espaco = 1200 - PISTA_IDENTIFICACAO.length - 2;
  return pessoais
    ? `${PISTA_IDENTIFICACAO}\n\n${pessoais.slice(0, espaco)}`
    : PISTA_IDENTIFICACAO;
}