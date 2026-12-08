// Testes da janela "como obter" das formas Prismana.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { obtainFor, OBTAIN_KINDS } from '../src/lib/prismana.ts';

const file = JSON.parse(readFileSync(new URL('../src/data/prismana.json', import.meta.url), 'utf8'));
const creatures = JSON.parse(readFileSync(new URL('../src/data/creatures.json', import.meta.url), 'utf8')).creatures;

test('Prismana de mapa traz a área, o Pacto e a fonte com endereço', () => {
  const o = obtainFor('stellarys', file);
  assert.equal(o.kind, 'map');
  assert.deepEqual(o.where, ['Forest of Falling Stars']);
  assert.equal(o.pact, true);
  assert.equal(o.seasonal, false);
  assert.match(o.source.url, /^https:\/\//);
});

test('Prismana sazonal leva o aviso da temporada nos dois idiomas', () => {
  const o = obtainFor('hypnyto', file);
  assert.equal(o.kind, 'pass');
  assert.equal(o.seasonal, true);
  assert.ok(o.seasonalNote.pt.includes('Temporada 3'));
  assert.ok(o.seasonalNote.en.includes('Season 3'));
  assert.equal(o.where.length, 0);
});

test('Aniimo sem registro devolve null', () => {
  assert.equal(obtainFor('emberpup', file), null);
});

test('toda forma Prismana da Anidex tem registro válido', () => {
  const comPrismana = creatures.filter((c) => c.forms?.some((f) => f.key === 'prismana')).map((c) => c.slug);
  const faltando = comPrismana.filter((s) => !obtainFor(s, file));
  assert.deepEqual(faltando, []);
  for (const s of comPrismana) {
    const e = file.aniimo[s];
    assert.ok(OBTAIN_KINDS.includes(e.kind), `${s}: tipo ${e.kind}`);
    assert.ok(file.sources[e.source], `${s}: fonte ${e.source}`);
    assert.equal(Boolean(e.text), Boolean(e.textEn), `${s}: texto sem o par em inglês`);
  }
});
