import { CHAO, ctx } from './tela.js';
import { imagens } from './recursos.js';

const CELULA = 96;
const QUADROS = 10;
const TAMANHO = 46;

export const MOEDAS = {
  bronze: { valor: 10, inicio: 0, cor: '#ff8a4c' },
  prata: { valor: 50, inicio: 10, cor: '#c9e6ee' },
  ouro: { valor: 100, inicio: 20, cor: '#ffd93b' },
};

export class Item {
  constructor(tipo, x, altura) {
    this.tipo = tipo;
    this.x = x;
    this.y = CHAO - altura;
    this.coletado = false;
  }

  get caixa() {
    return { x: this.x - 26, y: this.y - 26, w: 52, h: 52 };
  }

  get fora() {
    return this.coletado || this.x < -60;
  }

  desenhar(tempo) {
    const y = this.y + Math.sin(tempo * 4 + this.x * 0.006) * 4;
    if (this.tipo === 'coracao') {
      const t = 50 * (1 + Math.sin(tempo * 9) * 0.08);
      ctx.drawImage(imagens.coracao, this.x - t / 2, y - t * 0.42, t, t * 0.835);
      return;
    }
    const q = MOEDAS[this.tipo].inicio + (Math.floor(tempo * 14) % QUADROS);
    ctx.drawImage(imagens[this.tipo], q * CELULA, 0, CELULA, CELULA,
      this.x - TAMANHO / 2, y - TAMANHO / 2, TAMANHO, TAMANHO);
  }
}
