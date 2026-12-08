// Testes da lógica do site (Node 23+ roda .ts direto, removendo os tipos).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mergeAll, mergeCreature, missingFields, serial, elementPt } from '../src/lib/creatures.ts';
import { statusOf, sortForDisplay, timelineBars, formatBrt, periodLabel } from '../src/lib/events.ts';

const wiki = (o) => ({ slug: 'emberpup', nameEn: 'Emberpup', number: 1, element: 'Fire', role: null, stage: null, region: null, mobility: null, trait: null, skills: [], habitats: [], forms: [{ key: 'basic', label: 'Forma Básica', img: null }], wikiUrl: null, ...o });

test('dado de print vence o da wiki, sem apagar o que o print não trouxe', () => {
  const c = mergeCreature(wiki(), { namePt: 'Brasim', role: 'DPS', element: null, forms: [{ key: 'basic', label: 'Forma Básica', img: 'img/a.webp' }] });
  assert.equal(c.namePt, 'Brasim');
  assert.equal(c.role, 'DPS');
  assert.equal(c.element, 'Fire');
  assert.equal(c.forms[0].img, 'img/a.webp');
});

test('criatura só do manual entra na lista, ordenada por número', () => {
  const list = mergeAll([wiki()], { flameruff: { nameEn: 'Flameruff', number: 2 } });
  assert.deepEqual(list.map((c) => c.slug), ['emberpup', 'flameruff']);
});

test('ficha lista o que falta e formata o número', () => {
  assert.deepEqual(missingFields(wiki()), ['função', 'estágio', 'atributos', 'habilidades', 'arte']);
  assert.equal(serial(7), '007');
  assert.equal(serial(null), '???');
  assert.equal(elementPt('Fire'), 'Fogo');
});

const ev = (slug, start, end) => ({ slug, title: slug, kind: 'evento', start, end, summary: '', details: [], source: { name: '', url: '' } });
const NOW = new Date('2026-12-08T15:00:00-03:00');

test('status do evento pelo horário', () => {
  assert.equal(statusOf(ev('a', '2026-12-01T00:00:00Z', '2026-12-09T23:00:00Z'), NOW), 'ativo');
  assert.equal(statusOf(ev('b', '2026-12-10T10:00:00-04:00', null), NOW), 'em-breve');
  assert.equal(statusOf(ev('c', null, '2026-12-01T00:00:00Z'), NOW), 'encerrado');
});

test('ordem: acontecendo, em breve, encerrados', () => {
  const list = sortForDisplay([ev('fim', null, '2026-12-01T00:00:00Z'), ev('breve', '2026-12-10T00:00:00Z', null), ev('agora', null, '2026-12-09T00:00:00Z')], NOW);
  assert.deepEqual(list.map((e) => e.slug), ['agora', 'breve', 'fim']);
});

test('linha do tempo posiciona barras e o marcador de hoje dentro de 0–100%', () => {
  const { bars, nowLeft } = timelineBars([ev('a', '2026-12-01T00:00:00Z', '2026-12-09T23:00:00Z'), ev('velho', '2026-10-01T00:00:00Z', '2026-10-02T00:00:00Z')], NOW);
  assert.equal(bars.length, 1);
  assert.ok(bars[0].left >= 0 && bars[0].left + bars[0].width <= 100);
  assert.ok(nowLeft > 0 && nowLeft < 100);
});

test('período não inventa horário quando só a data foi anunciada', () => {
  assert.equal(periodLabel({ start: null, end: '2026-12-09T18:30:00-04:00' }), 'até 09/12, 19:30');
  assert.equal(periodLabel({ start: '2026-12-10T00:00:00-03:00', end: null, timeNote: 'após a manutenção' }), 'a partir de 10/12 (após a manutenção)');
});

test('horário mostrado em Brasília', () => {
  assert.equal(formatBrt('2026-12-09T19:00:00-04:00'), '09/12, 20:00');
  assert.equal(formatBrt(null), 'a anunciar');
});
