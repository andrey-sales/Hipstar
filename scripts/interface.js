import { dados } from './armazenamento.js';

const $ = seletor => document.querySelector(seletor);
const formatar = valor => Math.floor(valor).toLocaleString('pt-BR');

const palco = $('#palco');
const placar = { pontos: null, vidas: null, multiplicador: null };

export function mostrarEstado(estado) {
  palco.dataset.estado = estado;
  document.activeElement?.blur();
}

export function focar(id) {
  $(`#${id}`).focus({ preventScroll: true, focusVisible: false });
}

export function mostrarProgresso(valor) {
  $('#progresso').style.transform = `scaleX(${valor})`;
}

export function mostrarErro(texto) {
  $('#aviso').textContent = texto;
}

export function criarVidas(total) {
  $('#vidas').replaceChildren(...Array.from({ length: total }, () => document.createElement('i')));
}

export function atualizarPlacar(jogo) {
  const pontos = Math.floor(jogo.pontos);
  if (pontos !== placar.pontos) $('#pontos').textContent = formatar(placar.pontos = pontos);

  if (jogo.vidas !== placar.vidas) {
    placar.vidas = jogo.vidas;
    $('#vidas').setAttribute('aria-label', `Vidas: ${jogo.vidas}`);
    [...$('#vidas').children].forEach((vida, i) => vida.classList.toggle('vazia', i >= jogo.vidas));
  }

  if (jogo.multiplicador !== placar.multiplicador) {
    placar.multiplicador = jogo.multiplicador;
    $('#combo').classList.toggle('ativo', jogo.multiplicador > 1);
    if (jogo.multiplicador > 1) $('#multiplicador').textContent = `x${jogo.multiplicador}`;
  }
  $('#tempo-combo').style.transform = `scaleX(${Math.max(0, jogo.restoCombo)})`;
}

export function mostrarFase(nome) {
  const faixa = $('#faixa');
  faixa.textContent = nome;
  faixa.classList.remove('visivel');
  void faixa.offsetWidth;
  faixa.classList.add('visivel');
}

export function mostrarRecorde() {
  $('#recorde-menu').textContent = dados.recorde
    ? `Recorde: ${formatar(dados.recorde)} · Moedas: ${formatar(dados.moedas)}`
    : '';
}

export function mostrarFim(jogo, novoRecorde) {
  palco.classList.toggle('recorde', novoRecorde);
  $('#fim-pontos').textContent = formatar(jogo.pontos);
  $('#fim-recorde').textContent = formatar(dados.recorde);
  $('#fim-moedas').textContent = formatar(jogo.moedas);
}

export function mostrarSom() {
  $('#botao-som').setAttribute('aria-pressed', dados.som);
}
