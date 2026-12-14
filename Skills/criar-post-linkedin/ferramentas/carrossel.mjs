// Gera o carrossel do LinkedIn: uma foto por slide (para conferir) e o PDF (para subir).
// uso: node carrossel.mjs caminho/carrossel.html [slides...]
// Saem ao lado do HTML: carrossel-01.png, carrossel-02.png... e carrossel.pdf (não vão para o git).
// O PDF é montado com as próprias fotos, então fica igual ao que foi conferido.
// Com números (ex.: 2 5), só tira as fotos desses slides, para conferir um ajuste, e não gera o PDF.
import { abrirArte } from './comum.mjs';
import { readdirSync, rmSync, statSync } from 'node:fs';
import path from 'node:path';

const [arquivo, ...so] = process.argv.slice(2);
if (!arquivo) { console.error('uso: node carrossel.mjs carrossel.html [slides...]'); process.exit(1); }
const pasta = path.dirname(path.resolve(arquivo));
const nome = path.basename(arquivo, '.html');
const base = path.join(pasta, nome);
const foto = (n) => `${base}-${String(n).padStart(2, '0')}.png`;

const { browser, page } = await abrirArte(arquivo, { animada: false });
// Se o carrossel carrega fontes só usadas no SVG, ele expõe window.pronto (uma Promise) para esperarmos.
await page.evaluate(() => window.pronto);
const slides = await page.$$('.slide');
if (!slides.length) throw new Error('Nenhum slide: cada slide precisa ter a classe "slide" (veja modelo-carrossel.html).');

if (so.length) {
  for (const n of so.map(Number)) {
    if (!slides[n - 1]) throw new Error(`Não existe o slide ${n} (o carrossel tem ${slides.length}).`);
    await slides[n - 1].screenshot({ path: foto(n) });
    console.log(foto(n));
  }
  await browser.close();
  process.exit(0);
}

// Apaga as fotos de uma versão anterior (se o carrossel perdeu slides, elas sobrariam).
for (const f of readdirSync(pasta)) {
  if (new RegExp(`^${nome}-\\d+\\.png$`).test(f)) rmSync(path.join(pasta, f));
}

const paginas = [];
for (const [i, slide] of slides.entries()) {
  await slide.screenshot({ path: foto(i + 1) });
  console.log(foto(i + 1));
  // JPEG no PDF para ele ficar leve (o LinkedIn aceita até 100 MB, mas leve carrega mais rápido).
  const jpg = await slide.screenshot({ type: 'jpeg', quality: 92, encoding: 'base64' });
  paginas.push(`<img src="data:image/jpeg;base64,${jpg}">`);
}

await page.setContent(`<!doctype html><style>
  @page { size: 1080px 1350px; margin: 0; }
  html, body { margin: 0; }
  img { display: block; width: 1080px; height: 1350px; break-after: page; }
  img:last-child { break-after: auto; }
</style>${paginas.join('')}`, { waitUntil: 'load' });
const pdf = `${base}.pdf`;
await page.pdf({ path: pdf, preferCSSPageSize: true, printBackground: true });
await browser.close();

const mb = (statSync(pdf).size / 1024 / 1024).toFixed(1);
console.log(`\nPDF: ${pdf} (${slides.length} slides, ${mb} MB)`);
