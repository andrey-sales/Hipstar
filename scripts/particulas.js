import { ctx, sortear } from './tela.js';

const LIMITE = 240;

export class Particulas {
  constructor() {
    this.lista = [];
    this.textos = [];
  }

  limpar() {
    this.lista.length = 0;
    this.textos.length = 0;
  }

  emitir(quantidade, x, y, { cor, forca = 200, raio = 6, vida = 0.5, gravidade = 500, vx = 0, vy = 0 }) {
    for (let i = 0; i < quantidade && this.lista.length < LIMITE; i++) {
      const angulo = sortear(0, Math.PI * 2);
      const impulso = sortear(0.3, 1) * forca;
      const duracao = vida * sortear(0.6, 1);
      this.lista.push({
        x, y, cor, gravidade, duracao,
        vx: vx + Math.cos(angulo) * impulso,
        vy: vy + Math.sin(angulo) * impulso,
        raio: raio * sortear(0.5, 1),
        vida: duracao,
      });
    }
  }

  poeira(x, y, quantidade, forca = 90) {
    this.emitir(quantidade, x, y, { cor: '#fff8e0', forca, raio: 9, vida: 0.45, gravidade: -60, vx: -120, vy: -40 });
  }

  escrever(texto, x, y, cor = '#fff') {
    this.textos.push({ texto, x, y, cor, vida: 0.8 });
  }

  atualizar(dt) {
    for (const p of this.lista) {
      p.vida -= dt;
      p.vy += p.gravidade * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    for (const t of this.textos) {
      t.vida -= dt;
      t.y -= 80 * dt;
    }
    this.lista = this.lista.filter(p => p.vida > 0);
    this.textos = this.textos.filter(t => t.vida > 0);
  }

  desenhar() {
    for (const p of this.lista) {
      const resto = p.vida / p.duracao;
      ctx.globalAlpha = resto * 0.85;
      ctx.fillStyle = p.cor;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.raio * (0.4 + resto * 0.6), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.font = '30px Hipstar';
    ctx.textAlign = 'center';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#1c1f3a';
    for (const t of this.textos) {
      ctx.globalAlpha = Math.min(1, t.vida * 3);
      ctx.strokeText(t.texto, t.x, t.y);
      ctx.fillStyle = t.cor;
      ctx.fillText(t.texto, t.x, t.y);
    }
    ctx.globalAlpha = 1;
  }
}
