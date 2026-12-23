import { ALTURA, CHAO, ctx, limitar, sobrepoe, tela } from './tela.js';
import { imagens } from './recursos.js';
import { tocar, tocarImpacto } from './audio.js';
import { Cenario } from './cenario.js';
import { Gerador } from './gerador.js';
import { Jogador } from './jogador.js';
import { MOEDAS } from './item.js';
import { Particulas } from './particulas.js';

const PASSO = 1 / 120;
const DURACAO_COMBO = 2.4;
const DURACAO_CORTINA = 0.45;
const menosMovimento = matchMedia('(prefers-reduced-motion: reduce)');

export class Jogo {
  constructor(cartucho, { aoMudarFase, aoPerder }) {
    this.configuracao = cartucho.configuracao;
    this.vidaMaxima = cartucho.configuracao.vidaMaxima;
    this.aoMudarFase = aoMudarFase;
    this.aoPerder = aoPerder;
    this.cenario = new Cenario(cartucho.fases);
    this.gerador = new Gerador(cartucho.ondas);
    this.jogador = new Jogador();
    this.particulas = new Particulas();
    this.tempo = 0;
    this.noMenu = true;
    this.cortina = null;
    this.reiniciar();
  }

  reiniciar() {
    this.vidas = this.configuracao.vidaInicial;
    this.pontos = 0;
    this.moedas = 0;
    this.combo = 0;
    this.tempoCombo = 0;
    this.duracao = 0;
    this.velocidade = this.configuracao.velocidadeInicial;
    this.inimigos = [];
    this.itens = [];
    this.tremor = 0;
    this.clarao = 0;
    this.congelado = 0;
    this.tempoDerrota = 0;
    this.poeira = 0;
    this.encerrado = false;
    this.cenario.reiniciar();
    this.gerador.reiniciar();
    this.jogador.reiniciar();
    this.particulas.limpar();
  }

  get progresso() {
    return limitar(this.duracao / this.configuracao.segundosAteVelocidadeMaxima, 0, 1);
  }

  get multiplicador() {
    return Math.min(5, 1 + Math.floor(this.combo / 8));
  }

  get restoCombo() {
    return this.tempoCombo / DURACAO_COMBO;
  }

  trocarCena(aoFechar) {
    if (this.cortina) return;
    this.cortina = { tempo: 0, aoFechar };
  }

  atualizar(dt, ativo) {
    this.tempo += dt;
    this.atualizarCortina(dt);
    if (!ativo || this.encerrado) return;

    if (this.congelado > 0) {
      this.congelado -= dt;
      return;
    }
    const passos = Math.max(1, Math.ceil(dt / PASSO));
    for (let i = 0; i < passos && !this.encerrado; i++) this.passo(dt / passos);
  }

  atualizarCortina(dt) {
    if (!this.cortina) return;
    this.cortina.tempo += dt;
    if (this.cortina.tempo >= DURACAO_CORTINA && this.cortina.aoFechar) {
      this.cortina.aoFechar();
      this.cortina.aoFechar = null;
    }
    if (this.cortina.tempo >= DURACAO_CORTINA * 2) this.cortina = null;
  }

  passo(dt) {
    this.tremor = Math.max(0, this.tremor - dt * 2.6);
    this.clarao = Math.max(0, this.clarao - dt * 3.5);
    this.particulas.atualizar(dt);

    if (this.jogador.derrotado) {
      this.jogador.atualizar(dt, 0);
      this.tempoDerrota += dt;
      if (this.tempoDerrota > 1.1) {
        this.encerrado = true;
        this.aoPerder();
      }
      return;
    }

    this.duracao += dt;
    const { velocidadeInicial, velocidadeMaxima } = this.configuracao;
    this.velocidade = velocidadeInicial + (velocidadeMaxima - velocidadeInicial) * this.progresso;
    const avanco = this.velocidade * dt;
    this.pontos += avanco / 42;

    if (this.combo && (this.tempoCombo -= dt) <= 0) this.combo = 0;

    this.moverJogador(dt);
    this.gerador.atualizar(avanco, this);
    this.atualizarInimigos(dt);
    this.atualizarItens(avanco);

    const novaFase = this.cenario.atualizar(dt, avanco, this.pontos);
    if (novaFase) this.aoMudarFase(novaFase);
  }

  moverJogador(dt) {
    const { jogador, particulas } = this;
    const evento = jogador.atualizar(dt, this.velocidade);
    if (evento === 'pulo') {
      tocar('pulo');
      particulas.poeira(jogador.x, CHAO, 8);
    } else if (evento === 'puloDuplo') {
      tocar('pulo', 1.25);
      particulas.emitir(14, jogador.x, jogador.y - 20, { cor: '#5dffd0', forca: 190, vida: 0.45, gravidade: 200 });
    } else if (evento === 'pouso') {
      particulas.poeira(jogador.x, CHAO, 10, 130);
    }

    this.poeira -= dt;
    if (jogador.noChao && this.poeira <= 0) {
      this.poeira = 0.11;
      particulas.poeira(jogador.x - 24, CHAO, 1, 40);
    }
  }

  atualizarInimigos(dt) {
    const { jogador } = this;
    for (const inimigo of this.inimigos) {
      inimigo.atualizar(dt, this.velocidade);
      if (inimigo.abatido || !sobrepoe(jogador.caixa, inimigo.caixa)) continue;
      const alvo = inimigo.caixa;
      const porCima = jogador.vy > 0 && jogador.yAnterior <= alvo.y + alvo.h * 0.55;
      if (inimigo.tipo.pisavel && porCima) this.pisar(inimigo);
      else if (!jogador.invencivel) this.machucar();
      if (jogador.derrotado) break;
    }
    this.inimigos = this.inimigos.filter(i => !i.fora);
  }

  atualizarItens(avanco) {
    for (const item of this.itens) {
      item.x -= avanco;
      if (sobrepoe(this.jogador.caixa, item.caixa)) this.coletar(item);
    }
    this.itens = this.itens.filter(i => !i.fora);
  }

  pontuar(valor, x, y, cor) {
    this.combo++;
    this.tempoCombo = DURACAO_COMBO;
    const ganho = valor * this.multiplicador;
    this.pontos += ganho;
    this.particulas.escrever(`+${ganho}`, x, y - 26, cor);
  }

  pisar(inimigo) {
    inimigo.abater();
    this.jogador.quicar();
    this.congelado = 0.04;
    this.pontuar(inimigo.tipo.pontos, inimigo.x, inimigo.caixa.y, '#8fe3ff');
    this.particulas.emitir(18, inimigo.x, inimigo.y - 30, { cor: '#4fc3f7', forca: 280, raio: 8, gravidade: 900 });
    tocarImpacto(220);
  }

  coletar(item) {
    item.coletado = true;
    if (item.tipo === 'coracao') {
      this.vidas = Math.min(this.vidaMaxima, this.vidas + 1);
      this.particulas.emitir(16, item.x, item.y, { cor: '#ff6b81', forca: 220 });
      tocar('moeda', 0.75);
      return;
    }
    const { valor, cor } = MOEDAS[item.tipo];
    this.moedas++;
    this.pontuar(valor, item.x, item.y, cor);
    this.particulas.emitir(7, item.x, item.y, { cor, forca: 170, raio: 5, vida: 0.4 });
    tocar('moeda', 1 + (this.combo % 8) * 0.05, 0.4);
  }

  machucar() {
    this.vidas--;
    this.combo = 0;
    this.tremor = menosMovimento.matches ? 0 : 1;
    this.clarao = menosMovimento.matches ? 0 : 1;
    this.congelado = 0.09;
    this.particulas.emitir(16, this.jogador.x, this.jogador.y - 60, { cor: '#ff6b81', forca: 300 });
    tocarImpacto(110);
    if (this.vidas > 0) this.jogador.invencivel = 1.5;
    else this.jogador.derrotar();
  }

  desenhar() {
    if (this.noMenu) this.desenharMenu();
    else this.desenharPartida();
    if (this.cortina) this.desenharCortina();
  }

  desenharMenu() {
    const imagem = imagens.menu;
    const deriva = menosMovimento.matches ? 0 : Math.sin(this.tempo * 0.12) * 0.5;
    const escala = Math.max(tela.largura / imagem.width, ALTURA / imagem.height) * 1.08;
    const w = imagem.width * escala;
    const h = imagem.height * escala;
    ctx.drawImage(imagem, (tela.largura - w) * (0.5 + deriva), (ALTURA - h) / 2, w, h);
  }

  desenharPartida() {
    ctx.save();
    if (this.tremor > 0) {
      const forca = this.tremor ** 2 * 12;
      ctx.translate(tela.largura / 2, ALTURA / 2);
      ctx.scale(1 + forca / 400, 1 + forca / 400);
      ctx.translate(-tela.largura / 2 + Math.sin(this.tempo * 71) * forca, -ALTURA / 2 + Math.cos(this.tempo * 83) * forca);
    }
    this.cenario.desenhar(false);
    for (const item of this.itens) item.desenhar(this.tempo);
    for (const inimigo of this.inimigos) inimigo.desenhar();
    if (!this.jogador.derrotado) this.jogador.desenhar(this.tempo);
    this.cenario.desenhar(true);
    this.particulas.desenhar();
    if (this.jogador.derrotado) this.jogador.desenhar(this.tempo);
    ctx.restore();

    if (this.clarao > 0) {
      ctx.fillStyle = `rgba(255, 80, 100, ${this.clarao * 0.3})`;
      ctx.fillRect(0, 0, tela.largura, ALTURA);
    }
  }

  desenharCortina() {
    const { tempo } = this.cortina;
    const abertura = Math.abs(1 - tempo / DURACAO_CORTINA);
    const x = this.jogador.x;
    const y = CHAO - 70;
    const maximo = Math.hypot(tela.largura - x, y);
    ctx.fillStyle = '#1c1f3a';
    ctx.beginPath();
    ctx.rect(0, 0, tela.largura, ALTURA);
    ctx.arc(x, y, maximo * abertura ** 2, 0, Math.PI * 2, true);
    ctx.fill();
  }
}
