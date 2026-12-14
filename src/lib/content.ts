import { getCollection } from 'astro:content';

export async function getSpecialties() {
  const entries = await getCollection('specialties');
  return entries
    .map((entry) => ({ ...entry.data, entry }))
    .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title, 'es'));
}

export async function getServices() {
  const entries = await getCollection('services');
  return entries
    .map((entry) => ({ ...entry.data, entry }))
    .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title, 'es'));
}

export async function getDoctors() {
  const entries = await getCollection('doctors');
  return entries
    .map((entry) => ({ ...entry.data }))
    .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name, 'es'));
}

export async function getNews() {
  const entries = await getCollection('news');
  return entries
    .map((entry) => ({ ...entry.data, slug: entry.id, entry }))
    .sort((a, b) => a.order - b.order || b.date.getTime() - a.date.getTime());
}

export async function getSpecialtyDoctors(specialtySlug) {
  const doctors = await getDoctors();
  return doctors.filter((doctor) => doctor.specialty === specialtySlug);
}
