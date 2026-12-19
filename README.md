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

O número do WhatsApp está em `script.js` (`whatsappPhone = "5567992128462"`) e também
fixo nos links do `index.html` e no QR Code `assets/img/whatsapp-qrcode.svg`. Se mudar
o número, atualize os três lugares e gere um QR Code novo.

## Arquivos

- `index.html`: estrutura, SEO e textos da landing page.
- `styles.css`: visual responsivo e referências às imagens.
- `script.js`: link do WhatsApp e comportamento do cabeçalho.
- `privacidade.html`: política de privacidade (LGPD).
- `assets/img/`: imagens locais usadas na página, `favicon.svg` e `og-image.jpg` (prévia de links).
