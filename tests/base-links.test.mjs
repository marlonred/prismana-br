// Links internos dos guias (Markdown) são escritos sem o base do site: "/anidex/x/".
// O plugin (Sätteri, processador de Markdown do Astro 7) acrescenta o base certo para cada hospedagem (GitHub Pages "/prismana-br", Cloudflare "/").
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withBase, baseLinksPlugin } from '../src/lib/base-links.ts';

test('acrescenta o base a links internos', () => {
  assert.equal(withBase('/anidex/leafy/', '/prismana-br'), '/prismana-br/anidex/leafy/');
  assert.equal(withBase('/en/tier-list/', '/prismana-br/'), '/prismana-br/en/tier-list/');
});

test('base raiz deixa o link como está', () => {
  assert.equal(withBase('/anidex/leafy/', '/'), '/anidex/leafy/');
  assert.equal(withBase('/anidex/leafy/', ''), '/anidex/leafy/');
});

test('não mexe em links externos, âncoras, relativos ou que já têm o base', () => {
  for (const link of ['https://www.aniimo.com/', '//cdn.x/y', '#topo', 'anidex/', 'mailto:a@b.c']) {
    assert.equal(withBase(link, '/prismana-br'), link);
  }
  assert.equal(withBase('/prismana-br/anidex/', '/prismana-br'), '/prismana-br/anidex/');
});

// Contexto falso do Sätteri: registra as trocas pedidas com setField.
const fakeContext = () => {
  const calls = [];
  return { calls, setField: (node, key, value) => calls.push({ node, key, value }) };
};

test('plugin Sätteri troca a url de links e definições internos', () => {
  const plugin = baseLinksPlugin('/prismana-br');
  const ctx = fakeContext();
  const link = { type: 'link', url: '/anidex/leafy/' };
  const def = { type: 'definition', url: '/builds/' };
  plugin.link(link, ctx);
  plugin.definition(def, ctx);
  assert.deepEqual(ctx.calls, [
    { node: link, key: 'url', value: '/prismana-br/anidex/leafy/' },
    { node: def, key: 'url', value: '/prismana-br/builds/' },
  ]);
});

test('plugin Sätteri não pede troca quando o link não muda', () => {
  const ctx = fakeContext();
  baseLinksPlugin('/prismana-br').link({ type: 'link', url: 'https://x.com/' }, ctx);
  baseLinksPlugin('/').link({ type: 'link', url: '/anidex/' }, ctx);
  assert.equal(ctx.calls.length, 0);
});
