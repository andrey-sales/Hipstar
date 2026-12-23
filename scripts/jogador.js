import { CHAO, ctx, limitar } from './tela.js';
import { imagens } from './recursos.js';

const GRAVIDADE = 2600;
const PULO = 1010;
const PULO_DUPLO = 880;
const MEMORIA_PULO = 0.13;
const QUADRO = { w: 220, h: 270, total: 16, colunas: 4 };
const DESENHO = { w: 126, h: 155 };

export class Jogador {
  constructor() {
    this.x = 230;
    this.reiniciar();
  }

  reiniciar() {
    this.y = CHAO;
    this.vy = 0;
    this.yAnterior = CHAO;
    this.saltos = 0;
    this.noChao = true;
    this.segurando = false;
    this.descendo = false;
    this.pedidoPulo = 0;
    this.invencivel = 0;
    this.quadro = 0;
    this.giro = 0;
    this.inclinacao = 0;
    this.esticada = 0;
    this.impulsoEsticada = 0;
    this.derrotado = false;
  }

  get caixa() {
    return { x: this.x - 24, y: this.y - 112, w: 48, h: 108 };
  }

  pedirPulo() {
    this.pedidoPulo = MEMORIA_PULO;
    this.segurando = true;
  }

  soltarPulo() {
    this.segurando = false;
  }

  descer(ativo) {
    this.descendo = ativo;
  }

  quicar() {
    this.vy = this.segurando ? -960 : -760;
    this.saltos = 1;
    this.noChao = false;
    this.descendo = false;
    this.esticada = -0.2;
  }

  derrotar() {
    this.derrotado = true;
    this.vy = -900;
    this.noChao = false;
    this.giro = 0;
  }

  atualizar(dt, velocidade) {
    let evento = null;
    this.pedidoPulo -= dt;
    this.invencivel = Math.max(0, this.invencivel - dt);

    if (!this.derrotado && this.pedidoPulo > 0 && this.saltos < 2) {
      evento = this.saltos ? 'puloDuplo' : 'pulo';
      this.vy = this.saltos ? -PULO_DUPLO : -PULO;
      this.giro = this.saltos ? 1 : 0;
      this.saltos++;
      this.noChao = false;
      this.pedidoPulo = 0;
      this.esticada = 0.2;
    }

    this.yAnterior = this.y;
    if (!this.noChao) {
      this.vy += GRAVIDADE * this.fatorGravidade() * dt;
      this.y += this.vy * dt;
      if (!this.derrotado && this.y >= CHAO) {
        this.esticada = -limitar(this.vy / 5500, 0.08, 0.28);
        this.y = CHAO;
        this.vy = 0;
        this.saltos = 0;
        this.noChao = true;
        this.giro = 0;
        evento = 'pouso';
      }
    }

    this.animar(dt, velocidade);
    return evento;
  }

  fatorGravidade() {
    if (this.derrotado) return 1;
    if (this.descendo) return 3.4;
    if (this.vy < 0 && !this.segurando) return 2.1;
    if (Math.abs(this.vy) < 130 && this.segurando) return 0.6;
    return this.vy > 0 ? 1.25 : 1;
  }

  animar(dt, velocidade) {
    const cadencia = this.noChao ? 24 * (velocidade / 430) : 7;
    this.quadro = (this.quadro + cadencia * dt) % QUADRO.total;
    this.giro = Math.max(0, this.giro - dt / 0.38);
    const alvo = this.noChao ? 0 : limitar(this.vy / 4200, -0.2, 0.2);
    this.inclinacao += (alvo - this.inclinacao) * (1 - Math.exp(-14 * dt));
    this.impulsoEsticada += (-420 * this.esticada - 22 * this.impulsoEsticada) * dt;
    this.esticada += this.impulsoEsticada * dt;
  }

  desenhar(tempo) {
    const altura = CHAO - this.y;
    const sombra = limitar(1 - altura / 420, 0.25, 1);
    if (!this.derrotado) desenharSombra(this.x, 44 * sombra, 0.3 * sombra);

    if (this.invencivel > 0 && !this.derrotado) ctx.globalAlpha = 0.6 + 0.35 * Math.sin(tempo * 28);
    const q = Math.floor(this.quadro);
    const volta = this.derrotado ? this.vy / 1400 + 0.6 : (1 - (1 - this.giro) ** 2) * -Math.PI * 2;

    ctx.save();
    ctx.translate(this.x, this.y - DESENHO.h / 2 + 4);
    ctx.rotate(this.inclinacao + (this.giro || this.derrotado ? volta : 0));
    ctx.translate(0, DESENHO.h / 2);
    ctx.scale(1 - this.esticada * 0.8, 1 + this.esticada);
    ctx.drawImage(
      imagens.jogador,
      (q % QUADRO.colunas) * QUADRO.w, Math.floor(q / QUADRO.colunas) * QUADRO.h, QUADRO.w, QUADRO.h,
      -DESENHO.w / 2, -DESENHO.h, DESENHO.w, DESENHO.h,
    );
    ctx.restore();
    ctx.globalAlpha = 1;
  }
}

export function desenharSombra(x, raio, opacidade) {
  ctx.fillStyle = `rgba(10, 14, 32, ${opacidade})`;
  ctx.beginPath();
  ctx.ellipse(x, CHAO + 2, raio, raio * 0.18, 0, 0, Math.PI * 2);
  ctx.fill();
}
