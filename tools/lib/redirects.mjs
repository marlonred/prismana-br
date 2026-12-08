// Páginas que redirecionam o endereço antigo (GitHub Pages, /prismana-br/) para o novo (Cloudflare Pages).
// O GitHub Pages não faz redirecionamento no servidor; um meta refresh imediato com canonical é o que o
// Google trata como redirecionamento permanente. O script leva junto ?busca e #âncora.

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** Texto seguro dentro de <script>: JSON e sem "<" (impede fechar a tag). */
const jsString = (s) => JSON.stringify(s).replace(/</g, '\\u003c');
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
const joinUrl = (target, path) => `${target.replace(/\/+$/, '')}${path}`;

/** "anidex/x/index.html" -> "/anidex/x/" (aceita separador do Windows). */
export function pagePath(relFile) {
  const rel = relFile.replace(/\\/g, '/').replace(/^\/+/, '');
  return `/${rel.replace(/(^|\/)index\.html$/, '$1')}`;
}

function page(dest, script) {
  const url = escapeHtml(dest);
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>Prismana BR mudou de endereço</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="${url}">
<meta http-equiv="refresh" content="0; url=${url}">
<script>${script}</script>
</head>
<body>
<p>O Prismana BR mudou para <a href="${url}">${url}</a>.</p>
</body>
</html>
`;
}

/** Página que leva ao mesmo caminho no endereço novo. */
export function redirectPage(target, path) {
  const dest = joinUrl(target, path);
  return page(dest, `location.replace(${jsString(dest)} + location.search + location.hash);`);
}

/** 404 do endereço antigo: qualquer caminho desconhecido vai para o mesmo caminho no novo, sem o base. */
export function notFoundPage(target, base) {
  const root = joinUrl(target, '/');
  const prefix = base.replace(/\/+$/, '');
  const strip = prefix ? `.replace(/^${escapeRegex(prefix)}(?=\\/|$)/, "")` : '';
  const script = `location.replace(${jsString(target.replace(/\/+$/, ''))} + (location.pathname${strip} || "/") + location.search + location.hash);`;
  return page(root, script);
}
