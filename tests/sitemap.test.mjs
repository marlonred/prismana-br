// Mapa do site (sitemap.xml) e robots.txt, gerados no fim do build a partir das páginas que o Astro criou.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pageUrls, sitemapXml, robotsTxt } from '../src/lib/sitemap.ts';

const SITE = 'https://prismana-br.pages.dev';

test('caminhos do build viram endereços completos, em ordem e sem a 404', () => {
  assert.deepEqual(pageUrls(SITE, '/', ['anidex/', '', '404/', 'en/', '404']), [
    'https://prismana-br.pages.dev/',
    'https://prismana-br.pages.dev/anidex/',
    'https://prismana-br.pages.dev/en/',
  ]);
});

test('respeita o base do site e caminhos com ou sem barra inicial', () => {
  assert.deepEqual(pageUrls('https://marlonred.github.io', '/prismana-br', ['/guias/x/', 'eventos/']), [
    'https://marlonred.github.io/prismana-br/eventos/',
    'https://marlonred.github.io/prismana-br/guias/x/',
  ]);
});

test('não repete endereço', () => {
  assert.equal(pageUrls(SITE, '/', ['anidex/', '/anidex/']).length, 1);
});

test('sitemap.xml no formato do protocolo, com escape de &', () => {
  const xml = sitemapXml(['https://prismana-br.pages.dev/', 'https://prismana-br.pages.dev/a&b/']);
  assert.match(xml, /^<\?xml version="1\.0" encoding="UTF-8"\?>\n<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
  assert.match(xml, /<url><loc>https:\/\/prismana-br\.pages\.dev\/<\/loc><\/url>/);
  assert.match(xml, /<loc>https:\/\/prismana-br\.pages\.dev\/a&amp;b\/<\/loc>/);
  assert.match(xml, /<\/urlset>\n$/);
});

test('robots.txt libera tudo e aponta o mapa', () => {
  assert.equal(robotsTxt('https://prismana-br.pages.dev/sitemap.xml'), 'User-agent: *\nAllow: /\n\nSitemap: https://prismana-br.pages.dev/sitemap.xml\n');
});
