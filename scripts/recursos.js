export const imagens = {};

const SPRITES = {
  menu: 'assets/telaInicial.png',
  coracao: 'assets/coracao.png',
  jogador: 'personagem/correndo.png',
  gota: 'inimigos/gotinha.png',
  troll: 'inimigos/troll.png',
  voador: 'inimigos/gotinha-voadora.png',
  ouro: 'item/ouro.png',
  prata: 'item/prata.png',
  bronze: 'item/bronze.png',
};

async function buscar(caminho, tentativas = 3) {
  try {
    const resposta = await fetch(caminho);
    if (!resposta.ok) throw new Error(`${caminho}: ${resposta.status}`);
    return resposta;
  } catch (erro) {
    if (tentativas <= 1) throw erro;
    await new Promise(resolve => setTimeout(resolve, 400));
    return buscar(caminho, tentativas - 1);
  }
}

async function carregarImagem(nome, caminho) {
  const resposta = await buscar(caminho);
  imagens[nome] = await createImageBitmap(await resposta.blob());
}

export async function carregarCartucho() {
  const resposta = await buscar('cartucho/cartucho.json');
  return resposta.json();
}

export async function carregarRecursos(cartucho, aoAvancar) {
  const camadas = cartucho.fases.flatMap(fase => fase.camadas.map(c => [c.imagem, c.imagem]));
  const tarefas = [
    ...[...Object.entries(SPRITES), ...camadas].map(([nome, caminho]) => carregarImagem(nome, caminho)),
    document.fonts.load('20px Hipstar'),
  ];
  let prontas = 0;
  await Promise.all(tarefas.map(async tarefa => {
    await tarefa;
    aoAvancar(++prontas / tarefas.length);
  }));
}
