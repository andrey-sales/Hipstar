import { dados, salvar } from './armazenamento.js';

const trilha = new Audio('sons/trilha_jogo.mp3');
trilha.loop = true;

const amostras = {};
let contexto;
let saida;
let tocando = false;

async function carregarAmostra(nome, caminho) {
  const resposta = await fetch(caminho);
  amostras[nome] = await contexto.decodeAudioData(await resposta.arrayBuffer());
}

function atualizarTrilha() {
  trilha.volume = 0.45;
  if (tocando && dados.som) trilha.play().catch(() => {});
  else trilha.pause();
}

export function ativarAudio() {
  if (contexto) {
    if (contexto.state !== 'running') contexto.resume().catch(() => {});
    return;
  }
  const Contexto = window.AudioContext || window.webkitAudioContext;
  if (!Contexto) return;
  contexto = new Contexto();
  saida = contexto.createGain();
  saida.gain.value = dados.som ? 1 : 0;
  saida.connect(contexto.destination);
  carregarAmostra('pulo', 'sons/somPulo.mp3').catch(() => {});
  carregarAmostra('moeda', 'sons/coin.mp3').catch(() => {});
}

export function tocar(nome, tom = 1, volume = 0.6) {
  if (!dados.som || !amostras[nome]) return;
  const fonte = contexto.createBufferSource();
  const ganho = contexto.createGain();
  fonte.buffer = amostras[nome];
  fonte.playbackRate.value = tom;
  ganho.gain.value = volume;
  fonte.connect(ganho).connect(saida);
  fonte.start();
}

export function tocarImpacto(grave = 150) {
  if (!dados.som || !contexto) return;
  const agora = contexto.currentTime;
  const oscilador = contexto.createOscillator();
  const ganho = contexto.createGain();
  oscilador.type = 'triangle';
  oscilador.frequency.setValueAtTime(grave * 2, agora);
  oscilador.frequency.exponentialRampToValueAtTime(grave / 3, agora + 0.2);
  ganho.gain.setValueAtTime(0.5, agora);
  ganho.gain.exponentialRampToValueAtTime(0.001, agora + 0.22);
  oscilador.connect(ganho).connect(saida);
  oscilador.start(agora);
  oscilador.stop(agora + 0.23);
}

export function tocarTrilha(ligada, reiniciar = false) {
  tocando = ligada;
  if (reiniciar) trilha.currentTime = 0;
  atualizarTrilha();
}

export function alternarSom() {
  salvar({ som: !dados.som });
  if (saida) saida.gain.value = dados.som ? 1 : 0;
  atualizarTrilha();
}
