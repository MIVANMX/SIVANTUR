const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT = __dirname;
const TMP_DIR = path.join(ROOT, 'tmp');
const DIST_DIR = path.join(ROOT, 'dist');

if (!fs.existsSync(TMP_DIR)) fs.mkdirSync(TMP_DIR, { recursive: true });
if (!fs.existsSync(DIST_DIR)) fs.mkdirSync(DIST_DIR, { recursive: true });

console.log('→ Compilando Tailwind CSS...');
execSync('npx tailwindcss -i ./src/input.css -o ./tmp/tailwind.css --minify', {
  stdio: 'inherit',
  cwd: ROOT,
});

const css = fs.readFileSync(path.join(TMP_DIR, 'tailwind.css'), 'utf8');
let html = fs.readFileSync(path.join(ROOT, 'src', 'index.html'), 'utf8');

html = html.replace(
  /<!-- TAILWIND:STYLE -->[\s\S]*?<!-- \/TAILWIND:STYLE -->/,
  `<!-- TAILWIND:STYLE --><style>${css}</style><!-- /TAILWIND:STYLE -->`
);

fs.writeFileSync(path.join(DIST_DIR, 'sitio.html'), html);

const ASSETS_SRC = path.join(ROOT, 'src', 'assets');
const ASSETS_DST = path.join(DIST_DIR, 'assets');
if (fs.existsSync(ASSETS_SRC)) {
  if (!fs.existsSync(ASSETS_DST)) fs.mkdirSync(ASSETS_DST, { recursive: true });
  for (const file of fs.readdirSync(ASSETS_SRC)) {
    fs.copyFileSync(path.join(ASSETS_SRC, file), path.join(ASSETS_DST, file));
  }
  console.log('✓ Assets copiados → dist/assets/');
}

const LANDING_SRC = path.join(ROOT, 'src', 'luna-de-miel.html');
if (fs.existsSync(LANDING_SRC)) {
  fs.copyFileSync(LANDING_SRC, path.join(DIST_DIR, 'index.html'));
  fs.copyFileSync(LANDING_SRC, path.join(DIST_DIR, 'luna-de-miel.html'));
  console.log('✓ Landing luna de miel → dist/index.html (home) + dist/luna-de-miel.html');
} else {
  fs.copyFileSync(path.join(DIST_DIR, 'sitio.html'), path.join(DIST_DIR, 'index.html'));
}

fs.writeFileSync(path.join(DIST_DIR, 'robots.txt'), [
  'User-agent: *',
  'Allow: /',
  '',
  'Sitemap: https://www.sivantur.com/sitemap.xml'
].join('\n'));

fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://www.sivantur.com/</loc>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>https://www.sivantur.com/luna-de-miel.html</loc>
    <changefreq>monthly</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>https://www.sivantur.com/aviso-privacidad.html</loc>
    <changefreq>yearly</changefreq>
    <priority>0.3</priority>
  </url>
  <url>
    <loc>https://www.sivantur.com/terminos.html</loc>
    <changefreq>yearly</changefreq>
    <priority>0.3</priority>
  </url>
</urlset>
`);

const legalCss = `
  * { margin:0; padding:0; box-sizing:border-box; }
  body { font-family:'Outfit','Plus Jakarta Sans',sans-serif; background:#F8FAFC; color:#0F172A; line-height:1.7; }
  header { background:#002446; color:#fff; padding:24px 0; }
  .wrap { max-width:760px; margin:0 auto; padding:0 24px; }
  header .wrap { display:flex; align-items:center; justify-content:space-between; }
  h1 { font-size:20px; letter-spacing:.05em; }
  a { color:#005CFC; }
  main { padding:48px 0 72px; }
  h2 { color:#002446; font-size:17px; margin:28px 0 10px; }
  p, li { font-size:13.5px; color:#475569; margin-bottom:8px; }
  ul, ol { padding-left:22px; }
  .back { color:#fff; text-decoration:none; font-size:12px; font-weight:700; text-transform:uppercase; letter-spacing:.1em; }
  .back:hover { color:#38BDF8; }
  .placeholder { background:#F1F5F9; border:1px dashed #005CFC; color:#475569; padding:12px 16px; border-radius:8px; font-size:12.5px; margin:16px 0; }
`;

function legalPage(title, intro, sections) {
  const body = sections.map(s =>
    `<h2>${s.h}</h2>` + (s.t ? `<p>${s.t}</p>` : '') +
    (s.list ? `<ul>${s.list.map(i => `<li>${i}</li>`).join('')}</ul>` : '') +
    (s.placeholder ? `<div class="placeholder">${s.placeholder}</div>` : '')
  ).join('');
  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${title} · Sivantur</title>
<meta name="robots" content="noindex">
<style>${legalCss}</style>
</head>
<body>
<header>
  <div class="wrap">
    <h1>SIVANTUR · ${title}</h1>
    <a class="back" href="index.html">← Volver al sitio</a>
  </div>
</header>
<main class="wrap">
  <div class="placeholder">[LEGAL: PENDIENTE] Texto provisional. Este documento debe ser revisado y completado por un abogado.</div>
  <p>${intro}</p>
  ${body}
  <div class="placeholder">[LEGAL: PENDIENTE] Sustituye todo este contenido por el texto legal definitivo de Sivantur.</div>
</main>
</body>
</html>`;
}

fs.writeFileSync(path.join(DIST_DIR, 'aviso-privacidad.html'), legalPage(
  'Aviso de Privacidad',
  'En Sivantur nos comprometemos a proteger tus datos personales de acuerdo con la Ley Federal de Protección de Datos Personales en Posesión de los Particulares. Este es un borrador provisional.',
  [
    { h: '1. Responsable', placeholder: '[LEGAL: PENDIENTE] Nombre completo, razón social, domicilio y datos de contacto del responsable.' },
    { h: '2. Datos que recabamos', list: ['Nombre y apellidos', 'Correo electrónico', 'Número de WhatsApp', 'Preferencias de viaje, fechas y presupuesto'] },
    { h: '3. Finalidades', list: ['Diseñar y cotizar viajes a medida', 'Enviar propuestas y dar seguimiento', 'Contactarte para confirmar reservas'] },
    { h: '4. Uso de datos', t: 'Los datos se utilizan únicamente para las finalidades descritas y no se venden ni se transfieren a terceros sin tu consentimiento, salvo los proveedores necesarios para la reserva (tarifas de mayorista).' },
    { h: '5. Derechos ARCO', t: 'Puedes solicitar acceso, rectificación, cancelación u oposición de tus datos escribiendo a reservaciones@sivantur.com.' },
    { h: '6. Cambios al aviso', placeholder: '[LEGAL: PENDIENTE] Fecha de última actualización y política de notificación de cambios.' }
  ]
));

fs.writeFileSync(path.join(DIST_DIR, 'terminos.html'), legalPage(
  'Términos y Condiciones',
  'Estos Términos y Condiciones rigen el uso del sitio y los servicios de Sivantur. Este es un borrador provisional.',
  [
    { h: '1. Servicios', t: 'Sivantur es un controlador de viajes que diseña viajes a medida y ofrece paquetes curados con tarifas de mayorista. No vendemos vuelos sueltos.' },
    { h: '2. Precios', t: 'Los precios se muestran como "desde" en pesos mexicanos (MXN) y están sujetos a disponibilidad y a cambios sin previo aviso. La cotización formal se confirma por escrito.' },
    { h: '3. Reservas y pagos', placeholder: '[LEGAL: PENDIENTE] Política de pagos, anticipos, saldos y formas de pago.' },
    { h: '4. Cancelaciones', placeholder: '[LEGAL: PENDIENTE] Política de cancelación y reembolsos.' },
    { h: '5. Responsabilidad', t: 'Sivantur actúa como intermediario para reservas de terceros (hoteles, transportes, actividades). No nos hacemos responsables por fallas de proveedores externos, aunque asistimos 24/7 durante el viaje.' },
    { h: '6. Contacto', t: 'Para dudas sobre estos términos: reservaciones@sivantur.com.' }
  ]
));

fs.rmSync(TMP_DIR, { recursive: true, force: true });

console.log(`✓ Sitio anterior → dist/sitio.html (${(Buffer.byteLength(html) / 1024).toFixed(1)} KB)`);