import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { construirPistasMacroscopia, LIMITE_PISTAS, TERMOS_MACROSCOPIA } from "./pistas-macroscopia";

describe("Pistas de macroscopia", () => {
  test("envia a base mesmo sem vocabulário pessoal", () => {
    const pistas = construirPistasMacroscopia();
    for (const termo of TERMOS_MACROSCOPIA) assert.ok(pistas.includes(termo));
    assert.ok(pistas.includes("biópsia incisional"));
    assert.ok(pistas.includes("fragmento fusiforme"));
    assert.ok(pistas.length <= LIMITE_PISTAS);
  });
  test("a base não inclui diagnósticos nem critérios microscópicos", () => {
    const pistas = construirPistasMacroscopia();
    for (const termo of ["Breslow", "Clark", "carcinoma basocelular", "queratose seborreica", "acantose", "espongiose"]) {
      assert.equal(pistas.includes(termo), false);
    }
  });
  test("preserva termos pessoais sem duplicar termos da base", () => {
    const pistas = construirPistasMacroscopia("EPIDERME, bordo cruento");
    assert.ok(pistas.endsWith(", bordo cruento"));
    assert.equal(pistas.toLowerCase().split("epiderme").length - 1, 1);
  });
  test("limita o envio sem cortar palavras nem perder a base", () => {
    const pistas = construirPistasMacroscopia(`${"a".repeat(1200)}, bordo cruento`);
    assert.ok(pistas.length <= 1200);
    assert.ok(pistas.includes("bisseccionado"));
    assert.ok(pistas.endsWith(", bordo cruento"));
    assert.equal(pistas.includes("a".repeat(1200)), false);
  });
});