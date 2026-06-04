# Landing Perito Digital

Landing page estática institucional de Reginaldo Souza Oliveira, perito judicial
e assistente técnico em Perícia Digital, Grafotécnica e Documentoscopia.

## Como testar localmente

Abra `index.html` no navegador ou rode um servidor estático simples:

```powershell
python -m http.server 8000
```

Depois acesse:

```text
http://localhost:8000
```

## GitHub Pages

Publique a partir da branch `main`, pasta `/root`.

Depois do push para o GitHub, acesse:

`Settings` > `Pages` > `Build and deployment` > `Deploy from a branch` >
branch `main` > folder `/root`.

## Contato

Antes de publicar, confirme o número em `script.js`:

```js
const whatsappPhone = "5567992128462";
```

Use o formato com DDI e DDD, apenas números.

## Arquivos

- `index.html`: estrutura, SEO e textos da landing page.
- `styles.css`: visual responsivo e referências às imagens.
- `script.js`: link do WhatsApp e comportamento do cabeçalho.
- `assets/img/`: imagens locais usadas na página.
