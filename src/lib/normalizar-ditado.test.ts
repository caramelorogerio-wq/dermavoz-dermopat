import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizarDitado as n } from "./normalizar-ditado";
import { interpretarRespostaResumo } from "./comandos-voz";

test("dimensões por extenso viram algarismos com ×", () => {
  assert.equal(n("fuso com dez por cinco por quatro milímetros"), "Fuso com 10 × 5 × 4 mm");
});
test("numeração ditada com traço", () => {
  assert.equal(n("um traço fuso cutâneo. dois traço biópsia"), "1- Fuso cutâneo. 2- Biópsia");
});
test("aspas ditadas", () => {
  assert.equal(n("abre aspas lesão do dorso fecha aspas ponto fuso"), '"lesão do dorso". Fuso');
});
test("um gramatical mantém-se", () => {
  assert.equal(n("com um aspeto avermelhado"), "Com um aspeto avermelhado");
});
test("resumo técnico aceita 'são três'", () => {
  assert.deepEqual(interpretarRespostaResumo("fragmentos", "São três."), { tipo: "valor", resumo: { fragmentos: 3 } });
});
