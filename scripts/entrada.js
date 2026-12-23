const PULAR = ['Space', 'ArrowUp', 'KeyW'];
const DESCER = ['ArrowDown', 'KeyS'];
const DESLIZE = 45;

export function ouvirEntrada({ pular, soltar, descer, pausar, confirmar, som, perderFoco }) {
  addEventListener('keydown', evento => {
    if (evento.ctrlKey || evento.metaKey || evento.altKey) return;
    const emBotao = evento.target.closest?.('button') && ['Space', 'Enter'].includes(evento.code);
    if (emBotao) return;
    if ([...PULAR, ...DESCER].includes(evento.code)) evento.preventDefault();
    if (evento.repeat) return;

    if (PULAR.includes(evento.code)) pular();
    if (DESCER.includes(evento.code)) descer(true);
    if (['Space', 'Enter'].includes(evento.code)) confirmar();
    if (['Escape', 'KeyP'].includes(evento.code)) pausar();
    if (evento.code === 'KeyM') som();
  });

  addEventListener('keyup', evento => {
    if (PULAR.includes(evento.code)) soltar();
    if (DESCER.includes(evento.code)) descer(false);
  });

  const toques = new Map();
  addEventListener('pointerdown', evento => {
    if (evento.button || evento.target.closest?.('button')) return;
    toques.set(evento.pointerId, evento.clientY);
    pular();
  });
  addEventListener('pointermove', evento => {
    const inicio = toques.get(evento.pointerId);
    if (inicio !== undefined && evento.clientY - inicio > DESLIZE) descer(true);
  });
  for (const tipo of ['pointerup', 'pointercancel']) {
    addEventListener(tipo, evento => {
      if (!toques.delete(evento.pointerId)) return;
      soltar();
      descer(false);
    });
  }

  addEventListener('contextmenu', evento => evento.preventDefault());
  addEventListener('blur', perderFoco);
  document.addEventListener('visibilitychange', () => document.hidden && perderFoco());
}
