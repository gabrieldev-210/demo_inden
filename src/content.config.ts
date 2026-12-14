import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const specialties = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/specialties' }),
  schema: z.object({
    title: z.string(),
    slug: z.string(),
    summary: z.string(),
    image: z.string(),
    icon: z.string().default('stethoscope'),
    featured: z.boolean().default(false),
    order: z.number().default(99),
    seoTitle: z.string().optional(),
    seoDescription: z.string().optional(),
  }),
});

const services = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/services' }),
  schema: z.object({
    title: z.string(),
    slug: z.string(),
    summary: z.string(),
    image: z.string(),
    icon: z.string().default('stethoscope'),
    featured: z.boolean().default(false),
    order: z.number().default(99),
    seoTitle: z.string().optional(),
    seoDescription: z.string().optional(),
  }),
});

const doctors = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/doctors' }),
  schema: z.object({
    name: z.string(),
    slug: z.string(),
    specialty: z.string(),
    specialtyLabel: z.string(),
    role: z.string().default(''),
    phone: z.string().default('809-385-0451'),
    extension: z.string().default(''),
    schedule: z.string().default(''),
    photo: z.string().default('/images/doctor-placeholder.svg'),
    featured: z.boolean().default(false),
    order: z.number().default(99),
  }),
});

const news = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/news' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    category: z.string().default('Noticias'),
    excerpt: z.string(),
    cover: z.string(),
    featured: z.boolean().default(false),
    author: z.string().default('INDEN'),
    order: z.number().default(99),
    legacyUrl: z.string().optional(),
  }),
});

export const collections = { specialties, services, doctors, news };
