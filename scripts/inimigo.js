import { CHAO, ctx, sortear } from './tela.js';
import { imagens } from './recursos.js';
import { desenharSombra } from './jogador.js';

const TIPOS = {
  gota: {
    quadro: { w: 104, h: 104, colunas: 4, total: 28 },
    desenho: { w: 92, h: 92, base: 6 },
    caixa: { w: 58, h: 50, base: 2 },
    cadencia: 26, extra: 45, sombra: 36, pisavel: true, pontos: 50,
  },
  troll: {
    quadro: { w: 400, h: 400, colunas: 5, total: 28 },
    desenho: { w: 236, h: 236, base: 34 },
    caixa: { w: 84, h: 138, base: 0 },
    cadencia: 24, extra: 0, sombra: 62, pisavel: false,
  },
  voador: {
    quadro: { w: 200, h: 150, colunas: 3, total: 16 },
    desenho: { w: 140, h: 105, base: 0 },
    caixa: { w: 66, h: 50, base: 28 },
    cadencia: 20, extra: 65, sombra: 30, pisavel: true, pontos: 80,
  },
};

export class Inimigo {
  constructor({ tipo, altura = 0 }, x) {
    this.tipo = TIPOS[tipo];
    this.imagem = imagens[tipo];
    this.voa = tipo === 'voador';
    this.x = x;
    this.altura = altura;
    this.fase = sortear(0, Math.PI * 2);
    this.quadro = sortear(0, this.tipo.quadro.total);
    this.abatido = 0;
    this.atualizarAltura();
  }

  get caixa() {
    const { w, h, base } = this.tipo.caixa;
    return { x: this.x - w / 2, y: this.y - base - h, w, h };
  }

  get fora() {
    return this.x < -160 || this.abatido > 0.35;
  }

  atualizarAltura() {
    this.y = CHAO - this.altura - (this.voa ? Math.sin(this.fase) * 14 : 0);
  }

  abater() {
    this.abatido = 0.001;
  }

  atualizar(dt, velocidade) {
    if (this.abatido) {
      this.abatido += dt;
      this.x -= velocidade * dt;
      if (this.voa) this.y = Math.min(CHAO, this.y + 500 * dt);
      return;
    }
    this.x -= (velocidade + this.tipo.extra) * dt;
    this.fase += 5 * dt;
    this.quadro = (this.quadro + this.tipo.cadencia * dt) % this.tipo.quadro.total;
    this.atualizarAltura();
  }

  desenhar() {
    const { quadro, desenho, sombra } = this.tipo;
    const q = Math.floor(this.quadro);
    const amasso = Math.min(1, this.abatido / 0.12);
    desenharSombra(this.x, sombra * (1 - this.altura / 500), 0.26 * (1 - amasso));

    ctx.save();
    ctx.globalAlpha = 1 - Math.max(0, this.abatido - 0.12) / 0.23;
    ctx.translate(this.x, this.y);
    ctx.scale(1 + amasso * 0.45, 1 - amasso * 0.75);
    ctx.drawImage(
      this.imagem,
      (q % quadro.colunas) * quadro.w, Math.floor(q / quadro.colunas) * quadro.h, quadro.w, quadro.h,
      -desenho.w / 2, desenho.base - desenho.h, desenho.w, desenho.h,
    );
    ctx.restore();
  }
}
