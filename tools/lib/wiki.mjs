// Funções puras para ler o wikitext da Fandom (aniimo.fandom.com, CC BY-SA).
// Separadas do coletor para poderem ser testadas sem rede.

const FORM_LABELS = {
  basic: 'Forma Básica',
  highland: 'Forma de Planalto',
  timberline: 'Forma Arbórea',
  prismana: 'Prismana',
  beach: 'Forma de Praia',
  mountain: 'Forma de Montanha',
  nighttime: 'Forma Noturna',
  thunderstorm: 'Forma de Tempestade',
  rainfall: 'Forma de Chuva',
  forest: 'Forma de Floresta',
  grassland: 'Forma de Campina',
  plateau: 'Forma de Platô',
};

// Formas equivalentes que a wiki grafa de dois jeitos.
const FORM_ALIASES = { highlands: 'highland', 'mountain-woods': 'timberline', normal: 'basic' };

export const slugify = (s) =>
  String(s)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** Lê o bloco {{Aniimo Infobox ...}} (ou {{Aniimo ...}}) e devolve os campos como texto. */
export function parseInfobox(wikitext) {
  const start = wikitext.search(/\{\{\s*Aniimo(?: Infobox)?\s*\n?\s*\|/);
  if (start < 0) return null;
  let depth = 0;
  let end = wikitext.length;
  for (let i = start; i < wikitext.length - 1; i++) {
    const two = wikitext.slice(i, i + 2);
    if (two === '{{') { depth++; i++; continue; }
    if (two === '}}') { depth--; i++; if (depth === 0) { end = i + 1; break; } }
  }
  const body = wikitext.slice(start, end).replace(/^\{\{[^|]*\|/, '').replace(/\}\}$/, '');
  const fields = {};
  let key = null;
  for (const line of body.split('\n')) {
    const m = line.match(/^\s*\|?\s*([#\w. ]+?)\s*=\s*(.*)$/);
    if (m) {
      key = m[1].trim().toLowerCase();
      fields[key] = m[2];
    } else if (key) {
      fields[key] += '\n' + line;
    }
  }
  for (const k of Object.keys(fields)) fields[k] = fields[k].trim();
  return fields;
}

/** Remove marcação wiki: [[a|b]] -> b, [[a]] -> a, <br>, ''' e afins. */
export const cleanText = (s = '') =>
  s
    .replace(/\[\[(?:[^|\]]*\|)?([^\]]+)\]\]/g, '$1')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/'{2,3}/g, '')
    .replace(/[ \t]+/g, ' ')
    .trim();

/** Lista "*item\n*item" -> ['item', 'item'] (sem marcação, sem '?'). */
export const parseList = (s = '') =>
  s
    .split('\n')
    .map((l) => cleanText(l.replace(/^\s*\*\s*/, '')))
    .filter((l) => l && l !== '?');

// Sufixos de forma reconhecidos no nome do arquivo (casam pelo fim, para nomes com várias palavras).
const FORM_SUFFIX = new RegExp(
  `^(.+?)[ _](${[...Object.keys(FORM_LABELS), ...Object.keys(FORM_ALIASES)].map((k) => k.replace(/-/g, '[ _-]')).join('|')})\\.(png|jpe?g|webp)$`,
  'i',
);

/** "Emberpup_Highlands.png" -> { creature: 'emberpup', form: 'highland', name: 'Emberpup' }; null se não for arte de forma. */
export function parseImageName(file) {
  const m = String(file).match(FORM_SUFFIX);
  if (!m) return null;
  const form = slugify(m[2]);
  return { creature: slugify(m[1]), form: FORM_ALIASES[form] || form, name: m[1].replace(/_/g, ' ') };
}

export const formLabel = (form) => FORM_LABELS[form] || form;

/** Monta o registro de uma criatura a partir do infobox (campos ausentes ou '?' ficam null). */
export function creatureFromInfobox(title, fields) {
  const val = (k) => {
    const v = cleanText(fields?.[k] || '');
    return v && v !== '?' ? v : null;
  };
  // Alguns campos vêm como lista por forma ("*Grass (Basic Form)\n*Rock and Grass (...)"): vale o da forma básica.
  const first = (k) => {
    const items = parseList(fields?.[k] || '');
    return items.length ? items[0].replace(/\s*\(.*?\)\s*/g, '').trim() || null : null;
  };
  const rawNum = val('no.') || val('#');
  return {
    slug: slugify(title),
    nameEn: title,
    number: rawNum && /^\d+$/.test(rawNum) ? Number(rawNum) : null,
    element: first('element') || first('type'),
    role: val('role'),
    stage: val('stage'),
    region: val('region'),
    mobility: val('mobility'),
    trait: val('trait'),
    skills: parseList(fields?.combat_skills),
    habitats: parseList(fields?.habitats || fields?.habitat),
  };
}
