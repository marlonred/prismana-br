// Gera o site do endereço antigo (GitHub Pages): para cada página do build, uma página que redireciona
// para o mesmo caminho no Cloudflare Pages. A 404 cobre caminhos que não existem no build.
// Uso: node tools/build-redirects.mjs <pasta-do-build> <pasta-de-saida> <endereco-novo> <base-antigo>
// Ex.:  node tools/build-redirects.mjs dist dist-redirect https://prismana-br.pages.dev /prismana-br
import { readdir, mkdir, writeFile, rm } from 'node:fs/promises';
import { join, dirname, relative } from 'node:path';
import { pagePath, redirectPage, notFoundPage } from './lib/redirects.mjs';

const [src, out, target, base] = process.argv.slice(2);
if (!src || !out || !/^https:\/\//.test(target ?? '') || base === undefined) {
  console.error('Uso: node tools/build-redirects.mjs <build> <saida> <https://endereco-novo> <base-antigo>');
  process.exit(1);
}
// O Git Bash do Windows troca "/prismana-br" por "C:/Program Files/Git/prismana-br"; recusa em vez de gerar errado.
if (base !== '' && !/^\/[\w-]+(\/[\w-]+)*\/?$/.test(base)) {
  console.error(`Base inválido: "${base}". Use algo como /prismana-br (no Git Bash, rode com MSYS_NO_PATHCONV=1).`);
  process.exit(1);
}

const entries = await readdir(src, { recursive: true, withFileTypes: true });
const htmlFiles = entries
  .filter((e) => e.isFile() && e.name.endsWith('.html'))
  .map((e) => relative(src, join(e.parentPath, e.name)));

if (htmlFiles.length === 0) {
  console.error(`Nenhuma página .html em "${src}": rode o build antes.`);
  process.exit(1);
}

await rm(out, { recursive: true, force: true });
for (const rel of htmlFiles) {
  const html = rel === '404.html' ? notFoundPage(target, base) : redirectPage(target, pagePath(rel));
  const file = join(out, rel);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html);
}
if (!htmlFiles.includes('404.html')) await writeFile(join(out, '404.html'), notFoundPage(target, base));

console.log(`${htmlFiles.length} páginas de redirecionamento em "${out}" -> ${target}`);
