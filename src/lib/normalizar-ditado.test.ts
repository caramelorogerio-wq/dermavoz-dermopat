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

test("identificação completa da segunda amostra com pausas", () => {
  assert.equal(
    n("dois, traço, abrir aspas, dois, dorso, fechar aspas, traço, cilindro cutâneo com 4 mm de diâmetro e 5 mm de espessura, ponto."),
    '2- "2- dorso" - Cilindro cutâneo com 4 mm de diâmetro e 5 mm de espessura.',
  );
});

test("identificação com pausas funciona nas outras amostras e com algarismos", () => {
  for (const [ditado, numero] of [["um", 1], ["três", 3], ["doze", 12], ["vinte e dois", 22], ["2", 2]] as const) {
    assert.equal(n(`${ditado}, traço, abrir aspas, ${ditado}, dorso, fechar aspas, traço, cilindro cutâneo, ponto.`), `${numero}- "${numero}- dorso" - Cilindro cutâneo.`);
  }
});

test("não interpreta números gramaticais ou títulos divergentes como identificadores", () => {
  assert.equal(n('abrir aspas dois, dorso fechar aspas'), '"dois, dorso"');
  assert.equal(n('dois, traço, abrir aspas três, dorso fechar aspas traço cilindro'), '2- "três, dorso" - Cilindro');
  assert.equal(n('dois, traço, abrir aspas dorso fechar aspas traço cilindro'), '2- "dorso" - Cilindro');
  assert.equal(n('com um aspeto avermelhado, traçado regular'), 'Com um aspeto avermelhado, traçado regular');
});

test("traços no plural preserva a identificação completa", () => {
  assert.equal(
    n('dois traços abrir aspas dois traços escapular esquerdo fechar aspas traço fragmento fusiforme de pele com 27 por 10 por 8 milímetros ponto'),
    '2- "2- escapular esquerdo" - Fragmento fusiforme de pele com 27 × 10 × 8 mm.',
  );
});

test("charraspas fecha o título sem englobar a descrição clínica", () => {
  for (const [ditado, numero] of [["dois", 2], ["três", 3], ["doze", 12], ["vinte e dois", 22]] as const) {
    assert.equal(
      n(`${ditado}, traços, abrir aspas, ${ditado}, traços, sulco nasogeniano, charraspas, traço, fragmento fusiforme de pele, ponto.`),
      `${numero}- "${numero}- sulco nasogeniano" - Fragmento fusiforme de pele.`,
    );
  }
});

test("hesitação no título não apaga o cabeçalho ou inventa localização", () => {
  const resultado = n('dois traços abrir aspas dois traços hããã... escapular esquerdo charraspas traço fragmento fusiforme de pele');
  assert.equal(resultado, '2- "2- hããã. Escapular esquerdo" - Fragmento fusiforme de pele');
  assert.equal(n('fragmento fusiforme de pele'), 'Fragmento fusiforme de pele');
  assert.equal(n('traçado regular e traçador'), 'Traçado regular e traçador');
});
