import { ALTURA, ctx, tela } from './tela.js';
import { imagens } from './recursos.js';

const LARGURA = 1280;
const DURACAO_TROCA = 1.4;

function recortarChao(imagem, inicio) {
  const recorte = document.createElement('canvas');
  recorte.width = imagem.width;
  recorte.height = imagem.height;
  const c = recorte.getContext('2d');
  const y = inicio * imagem.height;
  const mascara = c.createLinearGradient(0, y - 14, 0, y + 14);
  mascara.addColorStop(0, '#0000');
  mascara.addColorStop(1, '#000');
  c.fillStyle = mascara;
  c.fillRect(0, 0, imagem.width, imagem.height);
  c.globalCompositeOperation = 'source-in';
  c.drawImage(imagem, 0, 0);
  return recorte;
}

function montarFase(fase) {
  const camadas = fase.camadas.flatMap(({ imagem, ritmo, chao, frente = false }) => {
    const fundo = { imagem: imagens[imagem], ritmo, frente };
    return chao ? [fundo, { imagem: recortarChao(imagens[imagem], chao), ritmo: 1, frente }] : [fundo];
  });
  return { ...fase, camadas };
}

export class Cenario {
  constructor(fases) {
    this.fases = fases.map(montarFase);
    this.reiniciar();
  }

  reiniciar() {
    this.atual = 0;
    this.anterior = 0;
    this.troca = 1;
    this.distancia = 0;
  }

  atualizar(dt, avanco, pontos) {
    this.distancia += avanco;
    this.troca = Math.min(1, this.troca + dt / DURACAO_TROCA);
    const proxima = this.fases.findLastIndex(fase => pontos >= fase.pontos);
    if (proxima <= this.atual || this.troca < 1) return null;
    this.anterior = this.atual;
    this.atual++;
    this.troca = 0;
    return this.fases[this.atual].nome;
  }

  desenhar(frente) {
    if (this.troca < 1) {
      this.desenharFase(this.anterior, frente, frente ? 1 - this.troca : 1);
      this.desenharFase(this.atual, frente, this.troca);
    } else {
      this.desenharFase(this.atual, frente, 1);
    }
    ctx.globalAlpha = 1;
  }

  desenharFase(indice, frente, opacidade) {
    ctx.globalAlpha = opacidade;
    for (const camada of this.fases[indice].camadas) {
      if (camada.frente !== frente) continue;
      const inicio = -((this.distancia * camada.ritmo) % LARGURA);
      for (let x = inicio; x < tela.largura; x += LARGURA) {
        const px = Math.round(x * tela.escala) / tela.escala;
        ctx.drawImage(camada.imagem, px, 0, LARGURA + 1 / tela.escala, ALTURA);
      }
    }
  }
}
