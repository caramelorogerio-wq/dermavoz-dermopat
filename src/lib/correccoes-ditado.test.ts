import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { aplicarCorreccoesDitado } from "./correccoes-ditado";
import { normalizarDitado } from "./normalizar-ditado";

const termos = [{ correcao_de: "ceratocantoma", termo: "queratoacantoma" }];

describe("Correções aprendidas no ditado", () => {
  test("aplica a substituição antes da normalização, sem otimização", () => {
    const resultado = aplicarCorreccoesDitado("ceratocantoma com um por 10 milímetros ponto", termos, true);
    assert.equal(normalizarDitado(resultado.texto), "Queratoacantoma com 1 × 10 mm.");
    assert.equal(resultado.substituicoes, 1);
  });
  test("não substitui quando a aprendizagem está desligada", () => {
    assert.deepEqual(aplicarCorreccoesDitado("ceratocantoma", termos, false), { texto: "ceratocantoma", substituicoes: 0 });
  });
  test("termos sem variante não alteram palavras semelhantes", () => {
    assert.equal(aplicarCorreccoesDitado("ceratocantoma", [{ termo: "queratoacantoma", correcao_de: null }], true).texto, "ceratocantoma");
  });
  test("respeita palavras completas, acentos e diferenças de maiúsculas", () => {
    assert.equal(aplicarCorreccoesDitado("CERATOCANTOMA, préceratocantoma ceratocantomas", termos, true).texto, "queratoacantoma, préceratocantoma ceratocantomas");
  });
  test("prefere a expressão completa e não aplica correções em cadeia", () => {
    const regras = [
      { correcao_de: "pele", termo: "derme" },
      { correcao_de: "pele fina", termo: "pele delgada" },
      { correcao_de: "derme", termo: "epiderme" },
    ];
    assert.equal(aplicarCorreccoesDitado("pele fina e pele", regras, true).texto, "pele delgada e derme");
  });
  test("trata caracteres especiais literalmente e tolera espaços na expressão", () => {
    assert.equal(aplicarCorreccoesDitado("a+b e derme   papilar", [
      { correcao_de: "a+b", termo: "A e B" },
      { correcao_de: "derme papilar", termo: "derme superficial" },
    ], true).texto, "A e B e derme superficial");
  });
  test("uma variante ambígua usa só a primeira correção, nunca ambas", () => {
    assert.equal(aplicarCorreccoesDitado("ceratocantoma", [...termos, { correcao_de: "ceratocantoma", termo: "outro termo" }], true).texto, "queratoacantoma");
  });
});