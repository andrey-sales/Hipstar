const CHAVE = 'hipstar';
const PADRAO = { recorde: 0, moedas: 0, partidas: 0, som: true };

function ler() {
  try {
    return { ...PADRAO, ...JSON.parse(localStorage.getItem(CHAVE)) };
  } catch {
    return { ...PADRAO };
  }
}

export const dados = ler();

export function salvar(mudancas) {
  Object.assign(dados, mudancas);
  try {
    localStorage.setItem(CHAVE, JSON.stringify(dados));
  } catch {}
}
