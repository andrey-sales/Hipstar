import { limitar, sortear, tela } from './tela.js';
import { Inimigo } from './inimigo.js';
import { Item } from './item.js';

const ESPACO = 58;

const FORMAS = {
  arco: i => 95 + Math.sin((i / 6) * Math.PI) * 165,
  linha: () => 60,
  alta: () => 230,
  onda: i => 130 + Math.sin(i * 1.05) * 70,
};

export class Gerador {
  constructor(ondas) {
    this.ondas = ondas;
    this.reiniciar();
  }

  reiniciar() {
    this.falta = 500;
    this.semCoracao = 0;
    this.ultima = null;
  }

  atualizar(avanco, jogo) {
    this.falta -= avanco;
    if (this.falta > 0) return;

    const x = tela.largura + 150;
    const onda = this.escolherOnda(jogo.pontos);
    const comprimento = Math.max(...onda.inimigos.map(i => i.distancia ?? 0));
    for (const inimigo of onda.inimigos) {
      jogo.inimigos.push(new Inimigo(inimigo, x + (inimigo.distancia ?? 0)));
    }

    const folga = limitar(1.75 - jogo.progresso * 0.5, 1.25, 1.75);
    const intervalo = comprimento + jogo.velocidade * sortear(folga, folga + 0.6);
    this.falta = intervalo;

    const meio = x + (comprimento + intervalo) / 2;
    this.semCoracao++;
    if (jogo.vidas < jogo.vidaMaxima && this.semCoracao > 9 && Math.random() < 0.3) {
      this.semCoracao = 0;
      jogo.itens.push(new Item('coracao', meio, 210));
      return;
    }

    const noChao = onda.inimigos.every(i => !i.altura);
    if (noChao && Math.random() < 0.55) this.criarMoedas(jogo, 'arco', x + comprimento / 2);
    else if (Math.random() < 0.8) {
      this.criarMoedas(jogo, ['linha', 'alta', 'onda'][Math.floor(Math.random() * 3)], meio);
    }
  }

  escolherOnda(pontos) {
    const liberadas = this.ondas.filter(o => pontos >= o.pontos && o !== this.ultima);
    this.ultima = liberadas[Math.floor(Math.random() * liberadas.length)];
    return this.ultima;
  }

  criarMoedas(jogo, forma, centro) {
    const quantidade = forma === 'arco' ? 7 : 6;
    const sorte = Math.random();
    const especial = sorte < 0.2 ? 'ouro' : sorte < 0.6 ? 'prata' : 'bronze';
    for (let i = 0; i < quantidade; i++) {
      const x = centro + (i - (quantidade - 1) / 2) * ESPACO;
      jogo.itens.push(new Item(i === 3 ? especial : 'bronze', x, FORMAS[forma](i)));
    }
  }
}
