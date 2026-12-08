import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Guias escritos por nós. Cada um cita as fontes e a data da última revisão.
// guias = PT-BR (original); guides = versão em inglês, com o mesmo nome de arquivo (o slug liga os dois).
const schema = z.object({
  title: z.string(),
  description: z.string(),
  updated: z.coerce.date(),
  sources: z.array(z.object({ name: z.string(), url: z.string().url() })).default([]),
});

const guias = defineCollection({ loader: glob({ pattern: '**/*.md', base: './src/content/guias' }), schema });
const guides = defineCollection({ loader: glob({ pattern: '**/*.md', base: './src/content/guides-en' }), schema });

export const collections = { guias, guides };
