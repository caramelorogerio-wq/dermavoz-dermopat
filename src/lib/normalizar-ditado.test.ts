import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { normalizarDitado as n } from "./normalizar-ditado";

describe("normalização alargada", () => {
  test("números por extenso em unidades, dimensões e contagens", () => {
    assert.equal(n("dois fragmentos com três por dois centímetros"), "2 fragmentos com 3 × 2 cm");
    assert.equal(n("amostra dois, bloco três"), "Amostra 2, bloco 3");
  });
  test("mantém um gramatical", () => {
    assert.equal(n("com um aspeto avermelhado"), "Com um aspeto avermelhado");
  });
  test("decimais falados e espaço do Whisper", () => {
    assert.equal(n("zero vírgula cinco milímetros"), "0,5 mm");
    assert.equal(n("um vírgula dois por zero vírgula oito centímetros"), "1,2 × 0,8 cm");
    assert.equal(n("0, 5 mm"), "0,5 mm");
  });
  test("intervalos", () => {
    assert.equal(n("blocos um a três"), "Blocos 1 a 3");
  });
  test("gramas", () => {
    assert.equal(n("peça com vinte gramas e 25 gramas"), "Peça com vinte gramas e 25 g");
  });
  test("parêntesis e traço", () => {
    assert.equal(n("lesão abrir parêntesis bloco um fechar parêntesis"), "Lesão (bloco 1)");
    assert.equal(n("nota abre parênteses margem"), "Nota (margem)");
    assert.equal(n("superfície traço área ulcerada"), "Superfície - área ulcerada");
  });
  test("aspas", () => {
    assert.equal(n('abrir aspas lesão do dorso fechar aspas ponto'), '"lesão do dorso".');
    assert.equal(n("abre aspas lesão pigmentada"), '"lesão pigmentada"');
  });
  test("parágrafo e mudança de linha", () => {
    assert.equal(n("pele parda novo parágrafo cortes seriados"), "Pele parda.\nCortes seriados");
    assert.equal(n("pele parda mudar de linha cortes"), "Pele parda\nCortes");
  });
  test("dois pontos de sutura preservado", () => {
    assert.equal(n("com dois pontos de sutura"), "Com 2 pontos de sutura".replace("2", "dois"));
  });
});
