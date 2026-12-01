// Gera o carrossel do LinkedIn: uma foto por slide (para conferir) e o PDF (para subir).
// uso: node carrossel.mjs caminho/carrossel.html
// Saem ao lado do HTML: carrossel-01.png, carrossel-02.png... e carrossel.pdf (não vão para o git).
// O PDF é montado com as próprias fotos, então fica igual ao que foi conferido.
import { abrirArte } from './comum.mjs';
import { readdirSync, rmSync, statSync } from 'node:fs';
import path from 'node:path';

const arquivo = process.argv[2];
if (!arquivo) { console.error('uso: node carrossel.mjs carrossel.html'); process.exit(1); }
const pasta = path.dirname(path.resolve(arquivo));
const nome = path.basename(arquivo, '.html');
const base = path.join(pasta, nome);

// Apaga as fotos de uma versão anterior (se o carrossel perdeu slides, elas sobrariam).
for (const f of readdirSync(pasta)) {
  if (new RegExp(`^${nome}-\\d+\\.png$`).test(f)) rmSync(path.join(pasta, f));
}

const { browser, page } = await abrirArte(arquivo, { animada: false });
const slides = await page.$$('.slide');
if (!slides.length) throw new Error('Nenhum slide: cada slide precisa ser um <svg class="slide"> (veja modelo-carrossel.html).');

const paginas = [];
for (const [i, slide] of slides.entries()) {
  const foto = `${base}-${String(i + 1).padStart(2, '0')}.png`;
  await slide.screenshot({ path: foto });
  console.log(foto);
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
