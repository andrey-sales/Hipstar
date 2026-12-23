# Hipstar

![Hipstar](assets/thumbnail.png)

[**Jogar no navegador**](https://andrey-sales.github.io/Hipstar/)

Jogo de corrida infinita para o navegador: pule inimigos, colete moedas e atravesse seis cenários enquanto a velocidade aumenta.

Feito em JavaScript e Canvas, sem dependências nem etapa de build.

## Como rodar

O jogo usa módulos ES, então precisa de um servidor local:

```bash
npx serve
```

Depois, abra o endereço que aparecer no terminal (normalmente `http://localhost:3000`).

## Controles

| Ação | Teclado | Celular |
|---|---|---|
| Pular | Espaço, ↑ ou W | Tocar |
| Pulo mais alto | Segurar | Segurar |
| Pulo duplo | Apertar de novo no ar | Tocar de novo no ar |
| Descer rápido | ↓ ou S | Deslizar para baixo |
| Pausar | P ou Esc | Botão de pausa |
| Som | M | Botão de som |

## Como jogar

- As gotas podem ser pisadas e rendem pontos. O troll precisa ser pulado.
- Moedas e pisões em sequência aumentam o multiplicador, até x5. Levar dano zera o combo.
- Corações recuperam uma vida, até o máximo de cinco.

## Dados salvos

Recorde, total de moedas, número de partidas e preferência de som ficam no `localStorage` do navegador.

## Estrutura

| Pasta | O que é |
|---|---|
| `scripts/` | Código do jogo |
| `cartucho/cartucho.json` | Velocidade, vidas, fases e ondas de inimigos |
| `cenario/`, `inimigos/`, `item/`, `personagem/` | Imagens |
| `sons/` | Trilha e efeitos |
