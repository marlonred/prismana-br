// Testes da página de Prismanas limitadas (src/lib/limited.ts + src/data/prismana-limited.json).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { spotlight, rotationAniimo, windowsFor } from '../src/lib/limited.ts';

const file = JSON.parse(readFileSync(new URL('../src/data/prismana-limited.json', import.meta.url), 'utf8'));
const phases = file.rotation.phases;
const at = (iso) => new Date(iso);

test('antes de começar, o destaque é a primeira fase com Prismana, em breve', () => {
  const s = spotlight(phases, at('2026-12-09T20:00:00-03:00'));
  assert.equal(s.status, 'em-breve');
  assert.deepEqual(s.phase.aniimo, ['scrubbit']);
});

test('no aquecimento (sem Prismana), o destaque pula para a próxima fase', () => {
  const s = spotlight(phases, at('2026-12-12T12:00:00-03:00'));
  assert.equal(s.status, 'em-breve');
  assert.deepEqual(s.phase.aniimo, ['scrubbit']);
});

test('durante uma semana, o destaque é a fase ativa', () => {
  const s = spotlight(phases, at('2026-12-22T12:00:00-03:00'));
  assert.equal(s.status, 'ativo');
  assert.deepEqual(s.phase.aniimo, ['jartillary']);
});

test('a virada de fase segue o horário do servidor (04:00 UTC-4 = 05:00 de Brasília)', () => {
  assert.deepEqual(spotlight(phases, at('2026-12-21T04:58:00-03:00')).phase.aniimo, ['scrubbit']);
  assert.deepEqual(spotlight(phases, at('2026-12-21T05:00:00-03:00')).phase.aniimo, ['jartillary']);
});

test('depois do evento não há destaque', () => {
  assert.equal(spotlight(phases, at('2027-01-19T00:00:00-03:00')), null);
});

test('lista as quatro sazonais na ordem das semanas, sem repetir', () => {
  assert.deepEqual(rotationAniimo(phases), ['scrubbit', 'jartillary', 'stashix', 'stromp']);
});

test('cada sazonal tem a sua semana e a volta no Carnaval', () => {
  const w = windowsFor('stashix', phases);
  assert.equal(w.length, 2);
  assert.equal(w[0].start, '2026-12-28T04:00:00-04:00');
  assert.equal(w[1].label, 'Carnaval Prismana');
  assert.deepEqual(windowsFor('emberpup', phases), []);
});

test('fases em ordem, sem buraco nem sobreposição, e com textos nos dois idiomas', () => {
  for (let i = 1; i < phases.length; i++) {
    const gap = Date.parse(phases[i].start) - Date.parse(phases[i - 1].end);
    assert.equal(gap, 60_000, `fase ${i}: começa 1 min depois do fim da anterior`);
  }
  for (const p of phases) {
    assert.equal(Boolean(p.label), Boolean(p.labelEn));
    assert.equal(Boolean(p.note), Boolean(p.noteEn));
  }
  for (const k of ['how', 'tip', 'servers', 'endNote', 'requirement']) assert.ok(file.rotation[`${k}En`], `rotation.${k}En`);
  for (const s of file.season) assert.ok(s.howEn && s.labelEn, s.slug);
  assert.ok(file.gift.textEn && file.gift.titleEn && file.gift.optionsNoteEn);
});

test('toda arte citada existe e toda fonte citada está declarada', () => {
  for (const p of Object.values(file.art)) assert.ok(existsSync(new URL(`../public/${p}`, import.meta.url)), p);
  for (const s of [file.rotation, ...file.season, file.gift]) assert.ok(file.sources[s.source], s.source);
  for (const slug of [...rotationAniimo(phases), ...file.season.map((s) => s.slug)]) assert.ok(file.art[slug], `arte de ${slug}`);
});

test('as opções do ovo de presente estão na Anidex com arte Prismana', () => {
  const creatures = JSON.parse(readFileSync(new URL('../src/data/creatures.json', import.meta.url), 'utf8')).creatures;
  for (const slug of file.gift.options) {
    const c = creatures.find((x) => x.slug === slug);
    assert.ok(c?.forms.some((f) => f.key === 'prismana' && f.img), slug);
  }
});
