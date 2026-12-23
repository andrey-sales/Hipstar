import { dados, salvar } from './armazenamento.js';
import { alternarSom, ativarAudio, tocarTrilha } from './audio.js';
import { ouvirEntrada } from './entrada.js';
import * as interfaceJogo from './interface.js';
import { Jogo } from './jogo.js';
import { carregarCartucho, carregarRecursos } from './recursos.js';
import { ajustarTela, prepararQuadro } from './tela.js';

const DT_MAXIMO = 0.05;
const ESPERA_REINICIO = 400;

export let jogo;
let estado = 'carregando';
let mudouEm = 0;
let ultimo = 0;

function mudarEstado(novo) {
  estado = novo;
  mudouEm = performance.now();
  interfaceJogo.mostrarEstado(novo);
}

function iniciar() {
  if (jogo.cortina || (estado === 'fim' && performance.now() - mudouEm < ESPERA_REINICIO)) return;
  ativarAudio();
  mudarEstado('entrando');
  jogo.trocarCena(() => {
    jogo.reiniciar();
    jogo.noMenu = false;
    mudarEstado('jogando');
    tocarTrilha(true, true);
    interfaceJogo.mostrarFase(jogo.cenario.fases[0].nome);
  });
}

function pausar() {
  if (estado !== 'jogando' || jogo.jogador.derrotado) return;
  jogo.jogador.soltarPulo();
  jogo.jogador.descer(false);
  mudarEstado('pausado');
  tocarTrilha(false);
  interfaceJogo.focar('continuar');
}

function continuar() {
  mudarEstado('jogando');
  tocarTrilha(true);
}

function irParaMenu() {
  if (jogo.cortina) return;
  registrarPartida();
  mudarEstado('entrando');
  jogo.trocarCena(() => {
    jogo.noMenu = true;
    abrirMenu();
  });
}

function abrirMenu() {
  interfaceJogo.mostrarRecorde();
  mudarEstado('menu');
  interfaceJogo.focar('jogar');
}

function registrarPartida() {
  const pontos = Math.floor(jogo.pontos);
  const novoRecorde = pontos > dados.recorde;
  salvar({
    recorde: Math.max(dados.recorde, pontos),
    moedas: dados.moedas + jogo.moedas,
    partidas: dados.partidas + 1,
  });
  return novoRecorde;
}

function perder() {
  tocarTrilha(false);
  interfaceJogo.mostrarFim(jogo, registrarPartida());
  mudarEstado('fim');
  interfaceJogo.focar('de-novo');
}

function trocarSom() {
  ativarAudio();
  alternarSom();
  interfaceJogo.mostrarSom();
}

function quadro(agora) {
  const dt = Math.min((agora - ultimo) / 1000, DT_MAXIMO);
  ultimo = agora;
  jogo.atualizar(Math.max(0, dt), estado === 'jogando');
  prepararQuadro();
  jogo.desenhar();
  if (estado === 'jogando') interfaceJogo.atualizarPlacar(jogo);
  requestAnimationFrame(quadro);
}

function ligarControles() {
  const aoClicar = (id, acao) => document.querySelector(`#${id}`).addEventListener('click', acao);
  aoClicar('jogar', iniciar);
  aoClicar('de-novo', iniciar);
  aoClicar('continuar', continuar);
  aoClicar('sair', irParaMenu);
  aoClicar('botao-pausa', pausar);
  aoClicar('botao-som', evento => {
    trocarSom();
    evento.currentTarget.blur();
  });

  ouvirEntrada({
    pular: () => estado === 'jogando' && jogo.jogador.pedirPulo(),
    soltar: () => jogo.jogador.soltarPulo(),
    descer: ativo => jogo.jogador.descer(ativo && estado === 'jogando' && !jogo.jogador.noChao),
    pausar: () => (estado === 'pausado' ? continuar() : pausar()),
    confirmar: () => {
      if (estado === 'menu' || estado === 'fim') iniciar();
      else if (estado === 'pausado') continuar();
    },
    som: trocarSom,
    perderFoco: pausar,
  });
}

async function carregar() {
  ajustarTela();
  addEventListener('resize', ajustarTela);
  interfaceJogo.mostrarSom();
  try {
    const cartucho = await carregarCartucho();
    await carregarRecursos(cartucho, interfaceJogo.mostrarProgresso);
    jogo = new Jogo(cartucho, { aoMudarFase: interfaceJogo.mostrarFase, aoPerder: perder });
  } catch (erro) {
    console.error(erro);
    interfaceJogo.mostrarErro('Não foi possível carregar o jogo. Recarregue a página para tentar de novo.');
    return;
  }
  interfaceJogo.criarVidas(jogo.vidaMaxima);
  ligarControles();
  abrirMenu();
  ultimo = performance.now();
  requestAnimationFrame(quadro);
}

carregar();
