export const ALTURA = 720;
export const CHAO = 604;

const LARGURA_MINIMA = 900;
const LARGURA_MAXIMA = 1720;

const palco = document.querySelector('#palco');
const canvas = document.querySelector('#tela');

export const ctx = canvas.getContext('2d', { alpha: false });
export const tela = { largura: 1280, escala: 1 };

export function ajustarTela() {
  const { innerWidth: w, innerHeight: h } = window;
  tela.largura = Math.min(LARGURA_MAXIMA, Math.max(LARGURA_MINIMA, (ALTURA * w) / h));
  const escala = Math.min(w / tela.largura, h / ALTURA);
  const densidade = Math.min(window.devicePixelRatio || 1, 2);

  palco.style.width = `${tela.largura * escala}px`;
  palco.style.height = `${ALTURA * escala}px`;
  palco.style.fontSize = `${16 * escala}px`;

  canvas.width = Math.round(tela.largura * escala * densidade);
  canvas.height = Math.round(ALTURA * escala * densidade);
  tela.escala = canvas.height / ALTURA;
  ctx.imageSmoothingQuality = 'high';
  ctx.fillStyle = '#1c1f3a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

export function prepararQuadro() {
  ctx.setTransform(tela.escala, 0, 0, tela.escala, 0, 0);
  ctx.globalAlpha = 1;
}

export const limitar = (valor, min, max) => Math.min(max, Math.max(min, valor));
export const sortear = (min, max) => min + Math.random() * (max - min);
export const sobrepoe = (a, b) =>
  a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
