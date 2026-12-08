// Testes da lógica do site (Node 23+ roda .ts direto, removendo os tipos).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyManual, hasContent, serial, elementPt, rolePt, stagePt, formPt, mainArt, prismanaArt, evolutionStages } from '../src/lib/creatures.ts';
import { statusOf, sortForDisplay, timelineBars, formatBrt, periodLabel } from '../src/lib/events.ts';
import { consensus, parseName, tierOf, isStale } from '../src/lib/tierlist.ts';

import { SERVERS, serverById, nextDailyReset, nextWeeklyReset, resetClockIn, resetIsPreviousDay, eventTimesFor, offsetLabel } from '../src/lib/servers.ts';

const BRT = -3;

test('reset diário de cada servidor visto de Brasília', () => {
  assert.equal(resetClockIn(serverById('na'), BRT), '05:00');
  assert.equal(resetClockIn(serverById('eu'), BRT), '01:00');
  assert.equal(resetClockIn(serverById('asia'), BRT), '17:00');
  assert.equal(resetIsPreviousDay(serverById('asia'), BRT), true);
  assert.equal(resetIsPreviousDay(serverById('na'), BRT), false);
  assert.equal(offsetLabel(-4), 'UTC−4');
  assert.equal(SERVERS.length, 3);
});

test('próximo reset diário e semanal', () => {
  const now = new Date('2026-12-08T15:00:00-03:00'); // terça
  assert.equal(nextDailyReset(serverById('na'), now).toISOString(), '2026-12-09T08:00:00.000Z');
  assert.equal(nextDailyReset(serverById('asia'), now).toISOString(), '2026-12-08T20:00:00.000Z');
  assert.equal(nextWeeklyReset(serverById('eu'), now).toISOString(), '2026-12-14T04:00:00.000Z');
});

test('evento usa horário específico do servidor quando existe', () => {
  const ev = { start: 'a', end: 'b', servers: { asia: { end: 'c' } } };
  assert.deepEqual(eventTimesFor(ev, 'asia'), { start: 'a', end: 'c' });
  assert.deepEqual(eventTimesFor(ev, 'eu'), { start: 'a', end: 'b' });
});

const src = (id, scale, tiers) => ({ id, name: id, url: '', updated: '2026-11-01', method: '', scale, tiers });

test('consenso faz a média das notas e separa a forma Prismana', () => {
  const list = consensus([
    src('a', { S: 100, B: 50 }, { S: ['Glacy', 'Turbo'], B: ['Glacy@prismana'] }),
    src('b', { T0: 90, T2: 40 }, { T0: ['Glacy'], T2: ['Turbo'] }),
  ]);
  const glacy = list.find((e) => e.key === 'glacy');
  assert.equal(glacy.score, 87); // (100 + 90 + 55*0.5) / 2.5
  assert.equal(glacy.tier, 'S');
  assert.equal(glacy.votes.length, 2);
  const turbo = list.find((e) => e.key === 'turbo');
  assert.equal(turbo.score, 67);
  assert.equal(turbo.divergent, true);
  assert.ok(list.some((e) => e.key === 'glacy@prismana' && e.prismana));
  assert.equal(list[0].key, 'glacy');
});

test('uma fonte só não leva ao topo', () => {
  const [e] = consensus([src('a', { SS: 92 }, { SS: ['Jabster'] })]);
  assert.equal(e.tier, 'A');
});

test('rótulo sem nota na escala é erro, não chute', () => {
  assert.throws(() => consensus([src('x', { S: 90 }, { A: ['Turbo'] })]));
});

test('nome, corte de tier e fonte velha', () => {
  assert.deepEqual(parseName('Irisalis@prismana'), { name: 'Irisalis', prismana: true, key: 'irisalis@prismana' });
  assert.equal(tierOf(82), 'S');
  assert.equal(tierOf(81), 'A');
  assert.equal(tierOf(10), 'C');
  assert.equal(isStale('2026-10-01', new Date('2026-12-08')), true);
  assert.equal(isStale('2026-11-23', new Date('2026-12-08')), false);
});

const creature = (o) => ({
  slug: 'emberpup', name: 'Emberpup', namePt: 'Brasim', elements: ['fire'], roles: ['dps'], stage: 1,
  forms: [{ key: 'basic', label: 'Basic Form', img: 'img/aniimo/emberpup/basic.webp' }, { key: 'prismana', label: 'Prismana Form', img: 'img/p.webp' }],
  evolution: { name: 'Emberpup', slug: 'emberpup', stage: 1, head: null, children: [{ name: 'Flameruff', slug: 'flameruff', stage: 2, head: null, children: [{ name: 'Scorchhowl', slug: 'scorchhowl', stage: 3, head: null, children: [] }, { name: 'Inferlupa', slug: 'inferlupa', stage: 3, head: null, children: [] }] }] },
  ...o,
});

test('dado conferido à mão vence o oficial sem apagar o resto', () => {
  const c = applyManual(creature(), { sparkling: ['dazzling'], roles: [], note: null });
  assert.deepEqual(c.sparkling, ['dazzling']);
  assert.deepEqual(c.roles, ['dps']);
  assert.equal(applyManual(creature(), undefined).name, 'Emberpup');
});

test('rótulos oficiais em PT, arte e evolução', () => {
  assert.equal(elementPt('grass'), 'Grama');
  assert.equal(elementPt('holy'), 'Luz');
  assert.equal(rolePt('break'), 'Quebra');
  assert.equal(stagePt(3), 'Nova');
  assert.equal(formPt('highland', 'Highland Form'), 'Planalto');
  assert.equal(formPt('mystery', 'Mystery Form'), 'Mystery');
  assert.equal(serial(7), '007');
  assert.equal(serial(null), '—');
  assert.equal(mainArt(creature()), 'img/aniimo/emberpup/basic.webp');
  assert.equal(prismanaArt(creature()), 'img/p.webp');
  assert.deepEqual(evolutionStages(creature().evolution).map((s) => s.map((n) => n.slug)), [['emberpup'], ['flameruff'], ['scorchhowl', 'inferlupa']]);
});

test('círculo vazio da wiki não vira habilidade (esconde a Mobilidade vazia)', () => {
  assert.equal(hasContent({ name: '', namePt: '', desc: '', icon: null }), false);
  assert.equal(hasContent({ name: '  ', desc: ' ', icon: null }), false);
  assert.equal(hasContent({ name: 'Hustle', desc: '', icon: null }), true);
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

test('rótulos e datas em inglês, campo traduzido com volta ao PT', async () => {
  const { elementName, roleName, stageName, formatDate, periodText, tr, trList } = await import('../src/i18n/index.ts');
  assert.equal(elementName('holy', 'pt'), 'Luz');
  assert.equal(elementName('holy', 'en'), 'Light');
  assert.equal(roleName('break', 'en'), 'Breaker');
  assert.equal(stageName(4, 'en'), 'Legendary');
  assert.equal(formatDate('2026-12-09T19:00:00-04:00', 'pt'), '09/12, 20:00');
  assert.equal(formatDate('2026-12-09T19:00:00-04:00', 'en'), 'Dec 9, 20:00');
  assert.equal(formatDate(null, 'en'), 'TBA');
  assert.equal(periodText({ start: null, end: '2026-12-09T19:00:00-04:00' }, 'en'), 'until Dec 9, 20:00');
  assert.equal(periodText({ start: '2026-12-10T00:00:00-03:00', end: null, timeNote: 'após a manutenção', timeNoteEn: 'after maintenance' }, 'en'), 'from Dec 10 (after maintenance)');
  assert.equal(tr({ why: 'porque', whyEn: 'because' }, 'why', 'en'), 'because');
  assert.equal(tr({ why: 'porque' }, 'why', 'en'), 'porque');
  assert.deepEqual(trList({ points: ['a'], pointsEn: ['b'] }, 'points', 'pt'), ['a']);
});
