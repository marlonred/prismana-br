// Título, descrição e dados estruturados (JSON-LD) que vão no <head> para os buscadores.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creatureSeo, websiteJsonLd, articleJsonLd, jsonLdText } from '../src/lib/seo.ts';

const bailite = { name: 'Bailite', namePt: 'Baialita', elements: ['Rocha'], roles: ['Quebra'], prismana: true };

test('ficha em PT leva o nome do jogo em português no título e na descrição', () => {
  const { title, description } = creatureSeo(bailite, 'pt');
  assert.equal(title, 'Bailite (Baialita) em Aniimo: atributos e habilidades');
  assert.match(description, /^Bailite \(Baialita no jogo em português\) em Aniimo: Rocha · Quebra\./);
  assert.match(description, /forma Prismana/);
});

test('ficha em EN usa só o nome em inglês e texto em inglês', () => {
  const { title, description } = creatureSeo({ ...bailite, elements: ['Rock'], roles: ['Breaker'] }, 'en');
  assert.equal(title, 'Bailite in Aniimo: stats and skills');
  assert.match(description, /^Bailite in Aniimo: Rock · Breaker\./);
  assert.doesNotMatch(description, /Baialita/);
});

test('sem nome em PT (ou igual ao inglês) e sem Prismana, o texto não inventa nada', () => {
  const plain = { name: 'Bolty', namePt: 'Bolty', elements: ['Elétrico'], roles: ['DPS', 'Suporte'], prismana: false };
  const { title, description } = creatureSeo(plain, 'pt');
  assert.equal(title, 'Bolty em Aniimo: atributos e habilidades');
  assert.match(description, /Elétrico · DPS, Suporte\./);
  assert.doesNotMatch(description, /Prismana/);
  assert.equal(creatureSeo({ ...plain, namePt: null }, 'pt').title, title);
});

test('descrição da ficha cabe no resultado de busca', () => {
  const long = { name: 'Fragrancier', namePt: 'Perfumária Silvestre', elements: ['Grama', 'Luz'], roles: ['Suporte', 'Cura'], prismana: true };
  assert.ok(creatureSeo(long, 'pt').description.length <= 170);
});

test('WebSite com nome, endereço e idioma', () => {
  const ld = websiteJsonLd({ name: 'Prismana BR', url: 'https://prismana-br.pages.dev/', description: 'Guia', lang: 'pt' });
  assert.deepEqual(ld, {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Prismana BR',
    url: 'https://prismana-br.pages.dev/',
    description: 'Guia',
    inLanguage: 'pt-BR',
  });
});

test('Article do guia com data de revisão e o site como autor', () => {
  const ld = articleJsonLd({
    headline: 'Como montar um time', description: 'Passo a passo', url: 'https://x.dev/guias/a/',
    dateModified: new Date('2026-12-08T00:00:00Z'), lang: 'en', siteName: 'Prismana BR', siteUrl: 'https://x.dev/',
  });
  assert.equal(ld['@type'], 'Article');
  assert.equal(ld.dateModified, '2026-12-08');
  assert.equal(ld.inLanguage, 'en');
  assert.deepEqual(ld.author, { '@type': 'Organization', name: 'Prismana BR', url: 'https://x.dev/' });
  assert.equal(ld.mainEntityOfPage, 'https://x.dev/guias/a/');
  assert.equal('image' in ld, false);
});

test('JSON-LD não deixa um texto fechar a tag <script>', () => {
  const text = jsonLdText({ name: '</script><script>alert(1)</script>' });
  assert.doesNotMatch(text, /<\/script>/i);
  assert.deepEqual(JSON.parse(text), { name: '</script><script>alert(1)</script>' });
});
