// Testes do catálogo de itens transportados (src/lib/items.ts + src/data/items.json).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { ITEM_GROUPS, itemUsers, groupItems } from '../src/lib/items.ts';

const file = JSON.parse(readFileSync(new URL('../src/data/items.json', import.meta.url), 'utf8'));
const creatures = JSON.parse(readFileSync(new URL('../src/data/creatures.json', import.meta.url), 'utf8')).creatures;
const slugs = new Set(creatures.map((c) => c.slug));

test('todo item do catálogo tem grupo válido, nomes e textos nos dois idiomas', () => {
  for (const [k, it] of Object.entries(file.catalog)) {
    assert.ok(ITEM_GROUPS.includes(it.group), `${k}: grupo "${it.group}"`);
    for (const f of ['name', 'namePt', 'base', 'baseEn', 'effect', 'effectEn']) assert.ok(it[f], `${k}: falta ${f}`);
    if (it.obtain) assert.ok(it.obtainEn, `${k}: falta obtainEn`);
    if (it.rarity) for (const r of ['rare', 'epic', 'legendary']) assert.match(it.rarity[r] ?? '', /^\+\d+(\.\d+)?%?$/, `${k}: raridade ${r}`);
  }
});

test('ícone declarado existe em public/', () => {
  for (const [k, it] of Object.entries(file.catalog)) {
    if (it.img) assert.ok(existsSync(new URL(`../public/${it.img}`, import.meta.url)), `${k}: ${it.img} não existe`);
  }
});

test('indicações só citam itens do catálogo, fontes conhecidas e Aniimo da Anidex', () => {
  const picks = [...Object.entries(file.nova).map(([s, p]) => [s, p]), ...Object.entries(file.alternatives).flatMap(([s, l]) => l.map((p) => [s, p]))];
  for (const [slug, p] of picks) {
    assert.ok(slugs.has(slug), `${slug} não está na Anidex`);
    assert.ok(file.sources[p.source], `${slug}: fonte "${p.source}" não existe`);
    for (const k of p.items) assert.ok(file.catalog[k], `${slug}: item "${k}" fora do catálogo`);
  }
});

const mini = {
  catalog: {
    a: { name: 'A', namePt: 'A', group: 'dano', base: 'x', effect: 'x' },
    b: { name: 'B', namePt: 'B', group: 'dano', base: 'x', effect: 'x', season: 2 },
    c: { name: 'C', namePt: 'C', group: 'cura', base: 'x', effect: 'x' },
    d: { name: 'D', namePt: 'D', group: 'dano', base: 'x', effect: 'x' },
  },
  nova: { zeta: { items: ['a'], source: 's' }, alfa: { items: ['a', 'c'], source: 's' } },
  alternatives: { zeta: [{ items: ['a', 'b'], source: 's' }], beta: [{ items: ['a'], source: 's' }] },
};

test('quem usa: build do jogo primeiro, depois comunidade, sem repetir', () => {
  const u = itemUsers(mini);
  assert.deepEqual(u.get('a'), [{ slug: 'alfa', byGame: true }, { slug: 'zeta', byGame: true }, { slug: 'beta', byGame: false }]);
  assert.deepEqual(u.get('b'), [{ slug: 'zeta', byGame: false }]);
  assert.deepEqual(u.get('d'), []);
});

test('grupos seguem a ordem fixa, mais usados primeiro e novos da temporada no fim', () => {
  assert.deepEqual(groupItems(mini), [{ group: 'dano', keys: ['a', 'd', 'b'] }, { group: 'cura', keys: ['c'] }]);
});

test('todo item do catálogo real aparece em algum grupo', () => {
  const all = groupItems(file).flatMap((g) => g.keys).sort();
  assert.deepEqual(all, Object.keys(file.catalog).sort());
});
