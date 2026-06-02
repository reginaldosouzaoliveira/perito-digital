# Landing Perito Digital

Landing page estática para captação de clientes em perícia forense digital,
grafotécnica e documentoscopia.

## Como usar

Abra `index.html` no navegador.

## GitHub Pages

Publique a partir da branch `main`, pasta `/root`.

Depois do push para o GitHub, acesse:

`Settings` > `Pages` > `Build and deployment` > `Deploy from a branch` >
branch `main` > folder `/root`.

Antes de publicar, edite `script.js` e substitua:

```js
const whatsappPhone = "5567992128462";
```

Use o formato com DDI e DDD, apenas números. Exemplo:

```js
const whatsappPhone = "5567992128462";
```

## Arquivos

- `index.html`: estrutura e textos da landing page.
- `styles.css`: visual responsivo.
- `script.js`: link do WhatsApp e comportamento do cabeçalho.
