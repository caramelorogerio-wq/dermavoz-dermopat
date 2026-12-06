import { test } from "node:test";
import assert from "node:assert/strict";
import { extrairCorreccoes } from "./vocabulario";

test("aprende erro de ouvido corrigido pela IA", () => {
  assert.deepEqual(extrairCorreccoes("lesão de carcinoma vasocelular no dorso", "lesão de carcinoma basocelular no dorso"), [
    { de: "vasocelular", para: "basocelular" },
  ]);
});
test("não aprende palavras clínicas diferentes", () => {
  assert.deepEqual(extrairCorreccoes("nódulo esbranquiçado no fuso", "placa eritematosa no shave"), []);
});
test("não aprende mudanças de género ou número", () => {
  assert.deepEqual(extrairCorreccoes("lesão esbranquiçado firme", "lesão esbranquiçada firme"), []);
});
test("frase reformulada não cria pares falsos", () => {
  assert.deepEqual(extrairCorreccoes("fuso elíptico de pele do dorso esquerdo", "fuso de pele elíptico do dorso"), []);
});
