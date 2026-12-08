// Notícias do site oficial (aniimo.com): sitemap, texto do artigo, último aviso de atualização e par PT/EN.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sitemapIds, htmlToText, isPatchNotice, latestPatch, pairByTime } from '../tools/lib/news.mjs';

const SITEMAP = `<urlset>
<url><loc>https://www.aniimo.com/pt/newslist/detail/100057</loc></url>
<url><loc>https://www.aniimo.com/pt/newslist/detail/100401</loc></url>
<url><loc>https://www.aniimo.com/pt/newslist/detail/100390</loc></url>
<url><loc>https://www.aniimo.com/pt/newslist/detail/weg0aOGA</loc></url>
<url><loc>https://www.aniimo.com/pt/newslist</loc></url>
</urlset>`;

test('sitemap: só IDs numéricos de notícia, do mais novo para o mais velho', () => {
  assert.deepEqual(sitemapIds(SITEMAP, 2), ['100401', '100390']);
  assert.deepEqual(sitemapIds(SITEMAP), ['100401', '100390', '100057']);
});

test('HTML do artigo vira texto com quebras de linha e sem entidades', () => {
  const html = '<p style="x">Olá,&nbsp;desbravantes!</p><p>A &amp; B<br>C</p><ul><li>um</li></ul>';
  assert.equal(htmlToText(html), 'Olá, desbravantes!\nA & B\nC\num');
});

test('aviso de atualização é patch; "problemas conhecidos" e outros não', () => {
  assert.equal(isPatchNotice('Temporada 2: Ecos do Mar que Canta, Parte I – Aviso de atualização de 10 de dezembro'), true);
  assert.equal(isPatchNotice('Season 2: Echoes of the Singing Sea, Part I – December 10 Update Notice'), true);
  assert.equal(isPatchNotice('Patch Notes-v1.1.3973445.0'), true);
  assert.equal(isPatchNotice('Season 2: Echoes of the Singing Sea, Part I – December 10 Update Notice — Known Issues & Fixes'), false);
  assert.equal(isPatchNotice('Temporada 2 – Aviso de atualização de 10 de dezembro – Problemas Conhecidos e Correções'), false);
  assert.equal(isPatchNotice('Encerramento da Temporada 1'), false);
});

test('último patch é o aviso publicado mais recente', () => {
  const items = [
    { id: '1', title: 'Aviso de atualização de 12 de novembro', publishTime: '2026-11-09 10:00:00' },
    { id: '2', title: 'Aviso de atualização de 10 de dezembro', publishTime: '2026-12-08 10:00:13' },
    { id: '3', title: 'Aviso de atualização – Problemas Conhecidos e Correções', publishTime: '2026-12-08 18:34:42' },
  ];
  assert.equal(latestPatch(items).id, '2');
  assert.equal(latestPatch([]), null);
});

test('par em inglês tem o mesmo horário de publicação', () => {
  const en = [{ id: '100398', publishTime: '2026-12-08 18:34:42' }, { id: '100386', publishTime: '2026-12-08 10:00:13' }];
  assert.equal(pairByTime({ id: '100390', publishTime: '2026-12-08 10:00:13' }, en).id, '100386');
  assert.equal(pairByTime({ id: '9', publishTime: '2026-01-01 00:00:00' }, en), null);
});

test('patch em events.json: link oficial e resumo nos dois idiomas', async () => {
  const { readFileSync } = await import('node:fs');
  const { patch } = JSON.parse(readFileSync(new URL('../src/data/events.json', import.meta.url), 'utf8'));
  assert.ok(patch, 'events.json sem o campo "patch"');
  assert.match(patch.url, /^https:\/\/www\.aniimo\.com\/pt\/newslist\/detail\/\d+$/);
  assert.match(patch.urlEn, /^https:\/\/www\.aniimo\.com\/newslist\/detail\/\d+$/);
  assert.match(patch.date, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(patch.points.length > 0);
  assert.equal(patch.points.length, patch.pointsEn.length, 'cada ponto em PT precisa do par em inglês');
});
