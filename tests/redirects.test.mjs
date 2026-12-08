// O GitHub Pages (endereço antigo) passa a servir só páginas que redirecionam para o Cloudflare Pages.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pagePath, redirectPage, notFoundPage } from '../tools/lib/redirects.mjs';

const TARGET = 'https://prismana-br.pages.dev';

test('arquivo do build vira o caminho da página', () => {
  assert.equal(pagePath('index.html'), '/');
  assert.equal(pagePath('anidex/stellarys/index.html'), '/anidex/stellarys/');
  assert.equal(pagePath('en\\guides\\x\\index.html'), '/en/guides/x/');
  assert.equal(pagePath('sitemap.html'), '/sitemap.html');
});

test('página de redirecionamento aponta para o mesmo caminho no endereço novo', () => {
  const html = redirectPage(TARGET, '/anidex/stellarys/');
  assert.match(html, /<meta http-equiv="refresh" content="0; url=https:\/\/prismana-br\.pages\.dev\/anidex\/stellarys\/">/);
  assert.match(html, /<link rel="canonical" href="https:\/\/prismana-br\.pages\.dev\/anidex\/stellarys\/">/);
  assert.match(html, /<meta name="robots" content="noindex">/);
  assert.match(html, /<a href="https:\/\/prismana-br\.pages\.dev\/anidex\/stellarys\/">/);
});

test('redirecionamento leva junto ?busca e #âncora pelo script', () => {
  const html = redirectPage(TARGET, '/guias/x/');
  assert.match(html, /location\.replace\("https:\/\/prismana-br\.pages\.dev\/guias\/x\/" \+ location\.search \+ location\.hash\)/);
});

test('endereço com barra final não duplica a barra', () => {
  assert.match(redirectPage(`${TARGET}/`, '/eventos/'), /url=https:\/\/prismana-br\.pages\.dev\/eventos\/"/);
});

test('escapa aspas e sinais de HTML no endereço', () => {
  const html = redirectPage(TARGET, '/a"<b>/');
  assert.ok(!html.includes('a"<b>'));
  assert.match(html, /a&quot;&lt;b&gt;/);
});

test('404 tira o /prismana-br do caminho pedido e manda para o endereço novo', () => {
  const html = notFoundPage(TARGET, '/prismana-br');
  assert.match(html, /location\.pathname\.replace\(\/\^\\\/prismana-br\(\?=\\\/\|\$\)\/, ""\)/);
  assert.match(html, /<meta http-equiv="refresh" content="0; url=https:\/\/prismana-br\.pages\.dev\/">/);
});
