// Importa el contenido extraído de ../inden hacia las colecciones de Astro
import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(process.cwd());
const SRC = path.resolve(ROOT, '..', 'inden');
const CONTENT = path.join(ROOT, 'src', 'content');
const PUBLIC_IMG = path.join(ROOT, 'public', 'images');

const readJson = async (f) => JSON.parse(await fs.readFile(path.join(SRC, '05-datos', f), 'utf8'));
const ensure = async (dir) => fs.mkdir(dir, { recursive: true });

function slugify(s = '') {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}
function yamlString(s = '') {
  return JSON.stringify(String(s).replace(/\r\n/g, '\n'));
}
function firstParagraph(body = '') {
  const blocks = body.split(/\n\s*\n/).map(s => s.trim()).filter(Boolean);
  const p = blocks.find(b => !b.startsWith('#') && !b.startsWith('![') && !b.startsWith('>') && !b.startsWith('|') && b.replace(/[*_#]/g, '').length > 40);
  let text = (p || '').replace(/[*_#]/g, '').replace(/\s+/g, ' ').trim();
  if (text.length > 220) text = text.slice(0, 220).replace(/\s+\S*$/, '') + '…';
  return text;
}
async function processBodyImages(body, mdFile, destDir, prefix) {
  const matches = [...body.matchAll(/!\[([^\]]*)\]\(([^)]+)\)/g)];
  let i = 0;
  for (const m of matches) {
    const raw = decodeURIComponent(m[2]);
    if (/^(https?:|data:)/.test(raw)) continue;
    const abs = path.resolve(path.dirname(mdFile), raw);
    i++;
    const local = await copyTo(abs, destDir, `${prefix}-inline-${i}`);
    if (local) body = body.replace(m[0], `![${m[1]}](${local})`);
  }
  return body;
}
function cleanBody(body = '', title = '') {
  let b = body;
  b = b.replace(/^#\s+.*$/m, '');
  if (title) {
    const esc = title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    b = b.replace(new RegExp(`^#{1,4}\\s*${esc}\\s*$`, 'gim'), '');
  }
  b = b.replace(/^#{1,4}\s*Noticias\s*$/gim, '');
  b = b.replace(/^#{4,6}\s+/gm, '### ');
  b = b.replace(/^\s*\*\*\s*$/gm, '');
  b = b.replace(/\n{3,}/g, '\n\n');
  return b.trim();
}
async function copyTo(srcFile, destDir, slug, fallback = null) {
  try {
    const ext = (path.extname(srcFile) || '.jpg').toLowerCase();
    const dest = path.join(destDir, `${slug}${ext}`);
    await ensure(destDir);
    await fs.copyFile(srcFile, dest);
    const rel = path.relative(path.join(ROOT, 'public'), dest).split(path.sep).join('/');
    return `/${rel}`;
  } catch {
    return fallback;
  }
}
function mdImage(mdFile, body) {
  const m = body.match(/!\[[^\]]*\]\(([^)]+)\)/);
  if (!m) return { body, src: null, raw: null };
  const abs = path.resolve(path.dirname(mdFile), decodeURIComponent(m[1]));
  return { body: body.replace(m[0], ''), src: abs, raw: m[1] };
}

await Promise.all([
  ensure(path.join(CONTENT, 'specialties')),
  ensure(path.join(CONTENT, 'services')),
  ensure(path.join(CONTENT, 'doctors')),
  ensure(path.join(CONTENT, 'news')),
  ensure(path.join(PUBLIC_IMG, 'specialties')),
  ensure(path.join(PUBLIC_IMG, 'services')),
  ensure(path.join(PUBLIC_IMG, 'doctors')),
  ensure(path.join(PUBLIC_IMG, 'news')),
]);

// ---------- Especialidades ----------
const specialtyIcon = {
  'diabetologia-y-nutricion': 'droplets',
  'oftalmologia': 'eye',
  'nefrologia': 'droplets',
  'cardiologia-y-medicina-interna': 'heart-pulse',
  'pediatria': 'baby',
  'pie-diabetico': 'footprints',
  'endocrinologia-adultos': 'activity',
  'odontologia': 'smile',
  'ginecologia-y-obstetricia': 'heart-handshake',
  'gastroenterologia': 'activity',
  'neurologia': 'brain',
  'psiquiatria': 'brain',
  'psicologia': 'heart-handshake',
  'urologia': 'droplets',
  'ortopedia': 'bone',
  'cirugia-general': 'scissors',
  'cirugia-vascular': 'activity',
  'dermatologia': 'sparkles',
  'infectologia': 'shield-check',
  'hematologia': 'droplet',
  'neumologia': 'wind',
  'otorrinolaringologia': 'ear',
  'anestesiologia': 'syringe',
  'anestesiologos': 'syringe',
  'consulta-de-neuropatia-diabetica': 'activity',
  'consulta-en-tecnologia-en-diabetes': 'cpu'
};
const featuredSpecialties = ['diabetologia-y-nutricion', 'oftalmologia', 'nefrologia', 'cardiologia-y-medicina-interna', 'pediatria', 'pie-diabetico', 'endocrinologia-adultos', 'odontologia'];
const titleOverrides = {
  'diabetologia-y-nutricion': 'Diabetología y Nutrición',
  'residencias-medicas': 'Residencias médicas',
};const specialtyOrder = [
  'diabetologia-y-nutricion', 'oftalmologia', 'nefrologia', 'cardiologia-y-medicina-interna',
  'pediatria', 'pie-diabetico', 'endocrinologia-adultos', 'odontologia',
  'ginecologia-y-obstetricia', 'gastroenterologia', 'neurologia', 'psiquiatria',
  'psicologia', 'urologia', 'ortopedia', 'cirugia-general', 'cirugia-vascular',
  'dermatologia', 'infectologia', 'hematologia', 'neumologia', 'otorrinolaringologia',
  'anestesiologia', 'consulta-de-neuropatia-diabetica', 'consulta-en-tecnologia-en-diabetes',
  'anestesiologos'
];
const specialtyImageFallback = {
  'diabetologia-y-nutricion': '/images/consultation.jpg',
  'oftalmologia': '/images/why-us.jpg',
  'nefrologia': '/images/services/hemodialisis.jpg',
  'cardiologia-y-medicina-interna': '/images/why-us.jpg',
  'pediatria': '/images/about.png',
  'pie-diabetico': '/images/consultation.jpg',
  'endocrinologia-adultos': '/images/consultation.jpg',
  'odontologia': '/images/consultation.jpg'
};

const specialtiesData = (await readJson('especialidades.json')).filter(x => !x.url.endsWith('/especialidades/') && !x.url.includes('/anestesiologos/'));
let specialtyCount = 0;
for (const item of specialtiesData) {
  const slug = new URL(item.url).pathname.split('/').filter(Boolean).pop();
  const mdFile = path.join(SRC, item.archivo);
  let body = '';
  try { body = (await fs.readFile(mdFile, 'utf8')).split(/\n---\n/).slice(1).join('\n---\n'); } catch {}
  const extracted = mdImage(mdFile, body);
  const image = extracted.src
    ? await copyTo(extracted.src, path.join(PUBLIC_IMG, 'specialties'), slug, specialtyImageFallback[slug] || '/images/why-us.jpg')
    : (specialtyImageFallback[slug] || '/images/why-us.jpg');
  const clean = cleanBody(extracted.body, item.titulo);
  const summary = firstParagraph(clean) || `Atención especializada en ${item.titulo.toLowerCase()} en el INDEN.`;
  const bodyWithImages = await processBodyImages(clean, mdFile, path.join(PUBLIC_IMG, 'specialties'), slug);

  const front = [
    '---',
    `title: ${yamlString(item.titulo)}`,
    `slug: ${yamlString(slug)}`,
    `summary: ${yamlString(summary)}`,
    `image: ${yamlString(image)}`,
    `icon: ${yamlString(specialtyIcon[slug] || 'stethoscope')}`,
    `featured: ${featuredSpecialties.includes(slug)}`,
    `order: ${specialtyOrder.indexOf(slug) >= 0 ? specialtyOrder.indexOf(slug) + 1 : 99}`,
    `seoTitle: ${yamlString(`${item.titulo} | INDEN`)}`,
    `seoDescription: ${yamlString(summary)}`,
    '---',
    ''
  ].join('\n');

  await fs.writeFile(path.join(CONTENT, 'specialties', `${slug}.md`), front + bodyWithImages + '\n', 'utf8');
  specialtyCount++;
}

// ---------- Servicios ----------
const serviceIcon = {
  'laboratorio-clinico': 'flask-conical',
  'medicos-de-imagenes': 'scan',
  'hemodialisis': 'droplets',
  'internamiento': 'bed',
  'consultas': 'stethoscope',
  'farmacia': 'pill',
  'farmacia-pie-diabetico': 'pill',
  'tienda-de-pie-diabetico': 'shopping-bag',
  'optica': 'glasses',
  'salud-mental': 'brain',
  'residencias-medicas': 'graduation-cap',
  'pacientes-de-primera-vez': 'user-plus'
};
const featuredServices = ['consultas', 'laboratorio-clinico', 'medicos-de-imagenes', 'hemodialisis', 'internamiento', 'farmacia'];
const serviceOrder = ['consultas', 'pacientes-de-primera-vez', 'laboratorio-clinico', 'medicos-de-imagenes', 'hemodialisis', 'internamiento', 'farmacia', 'farmacia-pie-diabetico', 'tienda-de-pie-diabetico', 'optica', 'salud-mental', 'residencias-medicas'];
const serviceImageFallback = {
  'consultas': '/images/services/consultas.jpg',
  'pacientes-de-primera-vez': '/images/consultation.jpg',
  'laboratorio-clinico': '/images/services/laboratorio.jpg',
  'medicos-de-imagenes': '/images/services/imagenes.jpg',
  'hemodialisis': '/images/services/hemodialisis.jpg',
  'internamiento': '/images/services/internamiento.jpg',
  'farmacia': '/images/services/farmacia.jpg',
  'farmacia-pie-diabetico': '/images/services/farmacia.jpg',
  'tienda-de-pie-diabetico': '/images/services/tienda.jpg',
  'optica': '/images/services/optica.jpg',
  'salud-mental': '/images/services/salud-mental.jpg',
  'residencias-medicas': '/images/services/consultas.jpg'
};

const servicesData = (await readJson('servicios.json')).filter(x => !x.url.endsWith('/servicios/'));
let serviceCount = 0;
for (const item of servicesData) {
  const slug = new URL(item.url).pathname.split('/').filter(Boolean).pop();
  const mdFile = path.join(SRC, item.archivo);
  let body = '';
  try { body = (await fs.readFile(mdFile, 'utf8')).split(/\n---\n/).slice(1).join('\n---\n'); } catch {}
  const extracted = mdImage(mdFile, body);
  const image = slug === 'residencias-medicas'
    ? '/images/services/residencias.jpg'
    : extracted.src
      ? await copyTo(extracted.src, path.join(PUBLIC_IMG, 'services'), slug, serviceImageFallback[slug] || '/images/services/consultas.jpg')
      : (serviceImageFallback[slug] || '/images/services/consultas.jpg');
  let clean = cleanBody(extracted.body, item.titulo);
  if (slug === 'residencias-medicas') {
    clean = `El INDEN es un hospital escuela con más de tres décadas de experiencia en la formación de especialistas.

## Programas de formación

- **Residencia de Diabetología y Nutrición** (desde 1988).
- **Residencia de Oftalmología** (desde 1991).
- **Fellow de Pie Diabético** (desde 2011).

Las tres especialidades están avaladas por la Universidad Iberoamericana (UNIBE), el Ministerio de Salud Pública y el Ministerio de Educación Superior, Ciencia y Tecnología (MESCYT).

## Educación continuada

Ofrecemos conferencias, simposios y cursos en línea para mantener actualizados a los profesionales de la salud en los últimos avances del tratamiento y manejo de la diabetes.

Para conocer requisitos, fechas y procesos de admisión, contacta con el departamento de docencia del INDEN.`;
  }
  const summary = firstParagraph(clean) || `Servicio de ${item.titulo.toLowerCase()} del INDEN.`;
  const bodyWithImages = await processBodyImages(clean, mdFile, path.join(PUBLIC_IMG, 'services'), slug);
  const front = [
    '---',
    `title: ${yamlString(item.titulo)}`,
    `slug: ${yamlString(slug)}`,
    `summary: ${yamlString(summary)}`,
    `image: ${yamlString(image)}`,
    `icon: ${yamlString(serviceIcon[slug] || 'stethoscope')}`,
    `featured: ${featuredServices.includes(slug)}`,
    `order: ${serviceOrder.indexOf(slug) >= 0 ? serviceOrder.indexOf(slug) + 1 : 99}`,
    `seoTitle: ${yamlString(`${item.titulo} | INDEN`)}`,
    `seoDescription: ${yamlString(summary)}`,
    '---',
    ''
  ].join('\n');

  await fs.writeFile(path.join(CONTENT, 'services', `${slug}.md`), front + bodyWithImages + '\n', 'utf8');
  serviceCount++;
}

// ---------- Médicos ----------
const specialtyMap = {
  'diabetología – nutrición': 'diabetologia-y-nutricion',
  'diabetologia - nutricion': 'diabetologia-y-nutricion',
  'diabetología - nutrición': 'diabetologia-y-nutricion',
  'cirugía general': 'cirugia-general',
  'cirugia general': 'cirugia-general',
  'endocrinología': 'endocrinologia-adultos',
  'endocrinologia': 'endocrinologia-adultos',
  'endocrinología pediátrica': 'pediatria',
  'endocriología pediátrica': 'pediatria',
  'pediatría': 'pediatria',
  'pediatria': 'pediatria',
  'oftalmología': 'oftalmologia',
  'oftalmologia': 'oftalmologia',
  'nefrología': 'nefrologia',
  'nefrologia': 'nefrologia',
  'cardiología': 'cardiologia-y-medicina-interna',
  'cardiologia': 'cardiologia-y-medicina-interna',
  'cardiología y medicina interna': 'cardiologia-y-medicina-interna',
  'ginecología y obstetricia': 'ginecologia-y-obstetricia',
  'ginecologia y obstetricia': 'ginecologia-y-obstetricia',
  'neurología': 'neurologia',
  'neurologia': 'neurologia',
  'gastroenterología': 'gastroenterologia',
  'gastroenterologia': 'gastroenterologia',
  'psiquiatría': 'psiquiatria',
  'psiquiatria': 'psiquiatria',
  'psicología': 'psicologia',
  'psicologia': 'psicologia',
  'odontología': 'odontologia',
  'odontologia': 'odontologia',
  'otorrinolaringología': 'otorrinolaringologia',
  'otorrinolaringologia': 'otorrinolaringologia',
  'ortopedia': 'ortopedia',
  'urología': 'urologia',
  'urologia': 'urologia',
  'cirugía vascular': 'cirugia-vascular',
  'cirugia vascular': 'cirugia-vascular',
  'neumología': 'neumologia',
  'neumologia': 'neumologia',
  'hematología': 'hematologia',
  'hematologia': 'hematologia',
  'infectología': 'infectologia',
  'infectologia': 'infectologia',
  'dermatología': 'dermatologia',
  'dermatologia': 'dermatologia',
  'anestesiología': 'anestesiologia',
  'anestesiologia': 'anestesiologia',
  'cirugía y pie diabético': 'pie-diabetico',
  'cirugia y pie diabetico': 'pie-diabetico',
  'pie diabético': 'pie-diabetico',
  'medicina interna': 'cardiologia-y-medicina-interna',
  'nutrición': 'diabetologia-y-nutricion',
  'cirugía': 'cirugia-general'
};
function specialtySlug(label = '') {
  const key = label.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
  return specialtyMap[key] || specialtyMap[label.toLowerCase()] || slugify(label) || 'medicina-general';
}

const directorio = await readJson('directorio.json');
let doctorCount = 0;
const usedSlugs = new Set();
for (const [index, doc] of directorio.entries()) {
  let slug = slugify(doc.nombre);
  if (!slug) slug = `medico-${index + 1}`;
  let base = slug;
  let n = 2;
  while (usedSlugs.has(slug)) slug = `${base}-${n++}`;
  usedSlugs.add(slug);

  let photo = '/images/doctor-placeholder.svg';
  if (doc.foto) {
    const m = doc.foto.match(/\/uploads\/(\d{4})\/(\d{2})\/(.+)$/);
    if (m) {
      const srcFile = path.join(SRC, '03-imagenes', '02-contenido', m[1], m[2], decodeURIComponent(m[3]));
      photo = await copyTo(srcFile, path.join(PUBLIC_IMG, 'doctors'), slug, photo) || photo;
    }
  }

  const record = {
    name: doc.nombre,
    slug,
    specialty: specialtySlug(doc.especialidad),
    specialtyLabel: doc.especialidad,
    role: doc.cargo || '',
    phone: doc.telefono || '809-385-0451',
    extension: doc.extension || '',
    schedule: doc.horario || '',
    photo,
    featured: index < 4 || /director|encargad/i.test(doc.cargo || ''),
    order: index + 1
  };
  await fs.writeFile(path.join(CONTENT, 'doctors', `${slug}.json`), JSON.stringify(record, null, 2), 'utf8');
  doctorCount++;
}

// ---------- Noticias ----------
const noticias = await readJson('noticias.json');
let newsCount = 0;
const usedNews = new Set();
for (const [index, item] of noticias.entries()) {
  const originalSlug = decodeURIComponent(new URL(item.url).pathname.split('/').filter(Boolean).pop() || '');
  let slug = slugify(originalSlug);
  if (slug.length > 88) {
    slug = slug.slice(0, 88);
    const cut = slug.lastIndexOf('-');
    if (cut > 40) slug = slug.slice(0, cut);
  }
  if (!slug) slug = `noticia-${index + 1}`;
  let base = slug, n = 2;
  while (usedNews.has(slug)) slug = `${base}-${n++}`;
  usedNews.add(slug);

  const mdFile = path.join(SRC, item.archivo);
  let body = '';
  try { body = (await fs.readFile(mdFile, 'utf8')).split(/\n---\n/).slice(1).join('\n---\n'); } catch {}
  const extracted = mdImage(mdFile, body);
  let cover = '/images/news/default.jpg';
  if (item.imagen) {
    const m = item.imagen.match(/\/uploads\/(\d{4})\/(\d{2})\/(.+)$/);
    if (m) {
      const srcFile = path.join(SRC, '03-imagenes', '02-contenido', m[1], m[2], decodeURIComponent(m[3]));
      cover = await copyTo(srcFile, path.join(PUBLIC_IMG, 'news'), slug, cover) || cover;
    }
  } else if (extracted.src) {
    cover = await copyTo(extracted.src, path.join(PUBLIC_IMG, 'news'), slug, cover) || cover;
  }

  const clean = cleanBody(extracted.body, item.titulo);
  const excerpt = firstParagraph(clean) || item.descripcion || 'Noticia institucional del INDEN.';
  const bodyWithImages = await processBodyImages(clean, mdFile, path.join(PUBLIC_IMG, 'news'), slug);
  const dateMatch = (item.imagen || '').match(/\/uploads\/(\d{4})\/(\d{2})\//);
  const date = dateMatch ? `${dateMatch[1]}-${dateMatch[2]}-01` : '2025-08-01';
  const category = /curso|capacit|educaci|residente|graduaci|jornada|seminario|taller/i.test(item.titulo)
    ? 'Educación'
    : /caminata|día mundial|feria|operativo|campamento|comunidad|pesquisaje|glaucoma|donaci/i.test(item.titulo)
      ? 'Comunidad'
      : /reconocimiento|ambulancia|emergencia|acuerdo|programa/i.test(item.titulo)
        ? 'Institucional'
        : 'Salud';

  const front = [
    '---',
    `title: ${yamlString(item.titulo)}`,
    `date: ${yamlString(date)}`,
    `category: ${yamlString(category)}`,
    `excerpt: ${yamlString(excerpt)}`,
    `cover: ${yamlString(cover)}`,
    `featured: ${index < 3}`,
    `author: ${yamlString('INDEN')}`,
    `order: ${index + 1}`,
    `legacyUrl: ${yamlString(item.url)}`,
    '---',
    ''
  ].join('\n');

  await fs.writeFile(path.join(CONTENT, 'news', `${slug}.md`), front + bodyWithImages + '\n', 'utf8');
  newsCount++;
}

console.log(`Especialidades: ${specialtyCount}`);
console.log(`Servicios: ${serviceCount}`);
console.log(`Médicos: ${doctorCount}`);
console.log(`Noticias: ${newsCount}`);

// Correcciones editoriales puntuales sobre los títulos importados
async function overrideTitle(relPath, from, to) {
  const file = path.join(CONTENT, relPath);
  let text = await fs.readFile(file, 'utf8');
  text = text.replaceAll(from, to);
  await fs.writeFile(file, text, 'utf8');
}
await overrideTitle('specialties/diabetologia-y-nutricion.md', 'Diabetologia y Nutrición', 'Diabetología y Nutrición');
await overrideTitle('services/residencias-medicas.md', 'Residencias Medicas', 'Residencias médicas');
