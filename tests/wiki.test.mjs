import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseInfobox, creatureFromInfobox, parseImageName, parseList, slugify } from '../tools/lib/wiki.mjs';

const EMBERPUP = `{{Stub}}
{{Aniimo Infobox
| image1 = <gallery>
File:Emberpup Normal.png|Basic Form
</gallery>
| region = [[Breezy Plains]]
| no. = 001
| element = [[Fire]]
| role = [[DPS]]
| stage = Lumin
| habitats = *[[Nimbus Fields]]
*[[Mistwoods]] <br>
| mobility = [[Hustle]]
| trait = [[Scorching Flames]]
| combat_skills = *[[Fire Bolt]]
*[[Pebble Kick]] (Highland Form Exclusive)
}}
'''Emberpup''' is a Fire-type.`;

test('lê os campos do infobox e limpa a marcação wiki', () => {
  const c = creatureFromInfobox('Emberpup', parseInfobox(EMBERPUP));
  assert.equal(c.slug, 'emberpup');
  assert.equal(c.number, 1);
  assert.equal(c.element, 'Fire');
  assert.equal(c.role, 'DPS');
  assert.equal(c.stage, 'Lumin');
  assert.equal(c.region, 'Breezy Plains');
  assert.equal(c.trait, 'Scorching Flames');
  assert.deepEqual(c.habitats, ['Nimbus Fields', 'Mistwoods']);
  assert.deepEqual(c.skills, ['Fire Bolt', 'Pebble Kick (Highland Form Exclusive)']);
});

test('campos com "?" viram null, sem inventar dado', () => {
  const c = creatureFromInfobox('Helmut', parseInfobox('{{Aniimo\n|image1 = x.png\n|# = ?\n|type = ?\n}}'));
  assert.equal(c.number, null);
  assert.equal(c.element, null);
  assert.deepEqual(c.skills, []);
});

test('elemento listado por forma usa o da forma básica', () => {
  const c = creatureFromInfobox('Tuckin', parseInfobox('{{Aniimo Infobox\n| element = *[[Grass]] (Basic Form)\n*Rock and Grass (Mountain Form)\n}}'));
  assert.equal(c.element, 'Grass');
});

test('página sem infobox devolve null', () => {
  assert.equal(parseInfobox('#REDIRECT [[Susuta]]'), null);
});

test('nome de imagem vira criatura + forma, com apelidos normalizados', () => {
  assert.deepEqual(parseImageName('Emberpup_Highlands.png'), { creature: 'emberpup', form: 'highland', name: 'Emberpup' });
  assert.deepEqual(parseImageName('Emberpup_Mountain_Woods.png'), { creature: 'emberpup', form: 'timberline', name: 'Emberpup' });
  assert.deepEqual(parseImageName('Iris_Prismana.png'), { creature: 'iris', form: 'prismana', name: 'Iris' });
  assert.deepEqual(parseImageName('Sugar_Slime_Basic.png'), { creature: 'sugar-slime', form: 'basic', name: 'Sugar Slime' });
  assert.equal(parseImageName('Emberpup_Profile.png'), null);
  assert.equal(parseImageName('Homeland_loading_screen.png'), null);
});

test('slugify remove acentos e símbolos', () => {
  assert.equal(slugify('Água Viva!'), 'agua-viva');
  assert.deepEqual(parseList('*a\n* [[b]]\n*?'), ['a', 'b']);
});
