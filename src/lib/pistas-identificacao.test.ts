import { test } from "node:test";
import assert from "node:assert/strict";
import { pistasComIdentificacao } from "./pistas-identificacao";
import { normalizarAspasDitadas, separarAmostrasHeuristica } from "./amostras";

test("pedido inclui apenas pista de identificação mesmo sem vocabulário pessoal", () => {
  const pista = pistasComIdentificacao();
  assert.ok(pista.includes('N- "N- título ditado" - descrição ditada'));
  assert.ok(pista.includes('«Traços»'));
  assert.ok(pista.includes('«charraspas»'));
  assert.ok(pista.includes('Não inventar títulos nem conteúdo'));
});

test("preserva pistas pessoais e respeita o limite existente de 1200 caracteres", () => {
  assert.ok(pistasComIdentificacao('papilomatosa').endsWith('\n\npapilomatosa'));
  const longa = pistasComIdentificacao('a'.repeat(1200));
  assert.equal(longa.length, 1200);
  assert.ok(longa.startsWith(pistasComIdentificacao()));
});

test("charraspas funciona também na separação manual de texto ditado", () => {
  assert.equal(normalizarAspasDitadas('abrir aspas escapular esquerdo charraspas fragmento'), '"escapular esquerdo" - fragmento');
  assert.deepEqual(
    separarAmostrasHeuristica('amostra abrir aspas dorso charraspas fragmento. amostra abrir aspas escapular esquerdo charraspas fuso'),
    [{ titulo: 'dorso', texto: 'fragmento' }, { titulo: 'escapular esquerdo', texto: 'fuso' }],
  );
});