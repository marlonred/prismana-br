// Leitor da wiki oficial: testa com um payload mínimo no mesmo formato "devalue" do Nuxt.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { unflatten, nuxtData, parseList, parseDetail, detailPath, formKey, keepDroppedPrismana } from '../tools/lib/official.mjs';

test('mantém a forma Prismana que a wiki deixou de listar quando a arte ainda existe', () => {
  const prismana = { key: 'prismana', label: 'Prismana Form', img: 'img/aniimo/inferlupa/prismana.webp' };
  const previous = [{ slug: 'inferlupa', forms: [{ key: 'basic', img: 'b.webp' }, prismana], hasPrismana: true }];
  const current = [{ slug: 'inferlupa', forms: [{ key: 'basic', img: 'b2.webp' }], hasPrismana: false }];

  const { creatures, kept } = keepDroppedPrismana(previous, current, () => true);

  assert.deepEqual(creatures[0].forms.map((f) => f.key), ['basic', 'prismana']);
  assert.equal(creatures[0].forms[0].img, 'b2.webp');
  assert.equal(creatures[0].hasPrismana, true);
  assert.deepEqual(kept, ['inferlupa']);
  assert.equal(current[0].forms.length, 1, 'não altera a lista recebida');
});

test('não traz de volta a forma Prismana sem arte nem mexe em quem ainda a tem', () => {
  const previous = [
    { slug: 'a', forms: [{ key: 'prismana', img: 'x.webp' }], hasPrismana: true },
    { slug: 'b', forms: [{ key: 'prismana', img: 'old.webp' }], hasPrismana: true },
  ];
  const current = [
    { slug: 'a', forms: [], hasPrismana: false },
    { slug: 'b', forms: [{ key: 'prismana', img: 'new.webp' }], hasPrismana: true },
    { slug: 'c', forms: [], hasPrismana: false },
  ];

  const { creatures, kept } = keepDroppedPrismana(previous, current, () => false);

  assert.deepEqual(kept, []);
  assert.equal(creatures[0].hasPrismana, false);
  assert.equal(creatures[1].forms[0].img, 'new.webp');
});

/** Achata um objeto no formato devalue (cada valor vira um índice do array). */
function flatten(value) {
  const arr = [];
  const put = (v) => {
    const i = arr.length;
    arr.push(null);
    if (v === null || typeof v !== 'object') arr[i] = v;
    else if (Array.isArray(v)) arr[i] = v.map(put);
    else arr[i] = Object.fromEntries(Object.entries(v).map(([k, x]) => [k, put(x)]));
    return i;
  };
  put(value);
  return arr;
}
const page = (data) => `<html><script type="application/json" id="__NUXT_DATA__">${JSON.stringify(flatten({ data }))}</script></html>`;

const circle = (name, desc, icon) => ({ type: 'circle', props: { descTitle: name, descContent: desc, icon, source: { power: '72', consume: '0' } } });
const DETAIL = {
  'aniimo-detail-[300001,"001","Basic Form","en"]': {
    searchKey: { entryId: '001', countryId: 300001, sortOrder: 1005100, currentMorphology: 'Basic Form', imageUrl: 'https://x/Wiki_Aniimo_10051.png', attributes: ['attributes-fire'], position: ['position-dps'], currentStage: '1' },
    morphologyList: [
      { entryId: '001', countryId: 300001, currentMorphology: 'Basic Form', visible: true },
      { entryId: '001', countryId: 300001, currentMorphology: 'Highland Form', visible: true },
    ],
    directories: [
      { components: [
        { type: 'aniimoInfo', props: { formData: { name: 'Emberpup', desc: 'Lively.', attributes: ['attributes-fire'], position: ['position-dps'], hp: 67, physicalAttack: 90, magicAttack: 40, physicalDefense: 60, magicDefense: 57, haste: 68, attributeValue: 382, weightMin: 23.4, weightMax: 34.9, gender: ['male'], currentStage: 1 } } },
        { type: 'crumbTitle', props: { title: 'Evolução' }, children: [{ type: 'evolution', props: { data: { name: 'Emberpup', icon: 'h1', stage: 1, children: [{ name: 'Flameruff', icon: 'h2', stage: 2, children: [] }] } } }] },
        { type: 'crumbTitle', props: { title: 'Habitats' }, children: [{ type: 'capsule', props: { title: 'Nimbus Fields', type: 'normal' } }] },
      ] },
      { components: [
        { type: 'crumbTitle', props: { title: 'Mobilidade' }, children: [circle('Hustle', 'Corre.', 'm1')] },
        { type: 'crumbTitle', props: { title: 'Traços' }, children: [circle('Scorching Flames', '+25%.', 't1')] },
        { type: 'crumbTitle', props: { title: 'Skills', useTabs: true, tabs: [{ title: 'Combat', children: [circle('Fire Kick', 'Chute.', 's1')] }, { title: 'Innate', children: [circle('ATK', 'Ataque.', 's2')] }] } },
      ] },
    ],
  },
};

test('unflatten resolve referências e embrulhos do Nuxt', () => {
  assert.deepEqual(unflatten([['ShallowReactive', 1], { a: 2 }, [3], 'x']), { a: ['x'] });
});

test('detalhe: atributos com rótulos do jogo, seções achadas pela estrutura', () => {
  const d = parseDetail(nuxtData(page(DETAIL)));
  assert.equal(d.name, 'Emberpup');
  assert.deepEqual(d.elements, ['fire']);
  assert.deepEqual(d.roles, ['dps']);
  assert.deepEqual(d.stats, { hp: 67, atk: 90, brk: 40, pdef: 60, mdef: 57, regen: 68, total: 382 });
  assert.deepEqual(d.habitats, ['Nimbus Fields']);
  assert.deepEqual(d.mobility.map((m) => m.name), ['Hustle']);
  assert.deepEqual(d.traits.map((m) => m.name), ['Scorching Flames']);
  assert.deepEqual(d.skills.map((s) => [s.kind, s.name, s.power]), [['combat', 'Fire Kick', 72], ['innate', 'ATK', 72]]);
  assert.equal(d.evolution.children[0].name, 'Flameruff');
  assert.equal(d.forms.length, 2);
});

test('lista e caminhos das páginas', () => {
  const list = parseList({ 'aniimo-wiki-list-en': [{ searchKey: { entryId: '004', sortOrder: 1005503, name: 'Inferlupa', imageUrl: 'u', countryId: 1000, description: 'd', currentMorphology: 'Prismana Form', currentStage: '3', position: ['position-break'], attributes: ['attributes-fire', 'attributes-dark'] } }] });
  assert.deepEqual(list[0].elements, ['fire', 'dark']);
  assert.deepEqual(list[0].roles, ['break']);
  assert.equal(detailPath({ entryId: '001', morphology: 'Basic Form', countryId: 300001 }), '/item/001/basic-form');
  assert.equal(detailPath({ entryId: '004', morphology: 'Prismana Form', countryId: 1000 }, 'pt'), '/pt/item/004/prismana-form/1000');
  assert.equal(formKey('Highland Form'), 'highland');
});

test('página sem dados Nuxt dá erro claro', () => {
  assert.throws(() => nuxtData('<html></html>'), /NUXT_DATA/);
});
