# Distribuidora Polar — site de demonstração

Site em React + Vite + Tailwind + Framer Motion. Tocar numa lata/garrafa troca o tema da página inteira (cores, produto, textos) em ~600 ms.

> **Site de demonstração.** Preços, horário, bairros, tempo médio, endereço e Instagram são **dados de exemplo**. O WhatsApp (11) 91080-2780 é o real da Polar.

---

## 1. Rodar no computador

Precisa do Node.js 18 ou mais novo.

```bash
npm install
npm run dev        # abre em http://localhost:5173/polar-demo/
npm run build      # gera a pasta dist/ pronta para publicar (já com o HTML pré-montado)
npm run preview    # testa a pasta dist/
```

`npm run build` gera o site para o endereço `/polar-demo/` (GitHub Pages).
Para Firebase, Vercel ou domínio próprio (site na raiz `/`), use:

```bash
npm run build:raiz
```

---

## 2. Onde trocar as fotos

Todas ficam em `public/img/`. Use **PNG ou WebP com fundo transparente**, de pé, com a lata/garrafa inteira e um pouco de margem. Tamanho bom: ~640 px de altura, até 150 KB.

| Arquivo | O que é |
|---|---|
| `public/img/coca.webp` | Coca-Cola (foto grande do topo e dos cards) |
| `public/img/guarana.webp` | Guaraná Antarctica |
| `public/img/heineken.webp` | Heineken long neck |
| `public/img/skol.webp` | Skol |
| `public/img/brahma.webp` | Brahma Chopp |
| `public/img/fanta.webp` | Fanta Laranja |
| `public/img/sprite.webp` | Sprite |
| `public/img/redbull.webp` | Red Bull |
| `public/img/mini/<id>.webp` | Miniatura de cada uma (mesma foto, ~160 px de altura) usada na fileira de escolha e no carrinho |
| `public/img/logo-emblema.webp` (+ `logo-emblema.png`) | Logo: urso + montanha + linha dourada (menu e rodapé) |
| `public/img/urso-marca.webp` (+ `urso-marca.png`) | **Urso branco transparente** da marca d'água atrás de "POLAR" |
| `public/img/urso-silhueta.svg` | Urso em silhueta (reserva, se a imagem do urso falhar) |
| `public/img/urso.png` / `urso.webp` | Urso colorido transparente (original, para outros usos) |
| `public/img/montanha.webp` (+ `montanha.png`) | Montanha nevada acima de "DISTRIBUIDORA" |
| `public/img/gelo.webp` | Gelo e respingos atrás da lata (fundo preto; o site "apaga" o preto sozinho) |
| `public/og.jpg` | Imagem que aparece quando o link é enviado no WhatsApp (1200×630) |
| `public/favicon.png` | Ícone da aba |

Dica: se a foto nova tiver **outro nome**, atualize o campo `imagem`/`mini` em `src/data/produtos.js`.
Se uma imagem não carregar, o site mostra um bloco colorido com o nome da bebida (não quebra).

Para converter PNG em WebP: https://squoosh.app (grátis, no navegador).

---

## 3. Como trocar produtos, preços e cores

Arquivo: `src/data/produtos.js`. Cada bebida é um bloco assim:

```js
{
  id: 'coca',                 // nome curto, sem espaço (também é o nome da foto)
  nome: 'Coca-Cola',
  marca: 'Coca-Cola',
  tamanho: 'Lata 350 ml',
  preco: 5.5,                 // use ponto: 5.5 = R$ 5,50
  imagem: 'img/coca.webp',
  mini: 'img/mini/coca.webp',
  corFundo: '#E0101F',        // cor clara do fundo (atrás da lata)
  corFundo2: '#3A0208',       // cor escura do fundo
  corTexto: '#FFFFFF',
  corDestaque: '#FF6B73',     // brilho do card, traço do preço
  descricao: 'Texto curto…',
  escala: 1,                  // tamanho na tela (garrafa long neck ~1.05)
},
```

- Para **adicionar**: copie um bloco, mude os dados e ponha a foto em `public/img/`.
- Para **tirar**: apague o bloco.
- A **primeira** bebida da lista é a que aparece ao abrir o site (e a única baixada logo de cara). Se mudar a primeira, troque também o nome da foto na linha `<link rel="preload" …>` do `index.html`.
- Quando os preços forem os reais, mude `PRECOS_SAO_EXEMPLO = true` para `false` (somem os avisos "*preço de exemplo").

Dados da loja (WhatsApp, horário, bairros, pagamento, tempo médio, endereço, Instagram, texto da faixa dourada): `src/data/polar.js`. Quando um dado for confirmado, troque `exemplo: true` por `exemplo: false` (some a etiqueta "EXEMPLO"). No Instagram, ponha a URL em `url:` para virar link.

No rodapé, o selo "Site de demonstração" fica em `src/components/Rodape.jsx` (apague quando o site for oficial). Também tire a linha `<meta name="robots" content="noindex">` do `index.html` para o Google poder mostrar o site.

---

## 4. Publicar no Firebase Hosting (grátis)

```bash
npm install -g firebase-tools
firebase login
npm run build:raiz
firebase init hosting
#   - escolha o projeto (ou crie um)
#   - "public directory": dist
#   - "single-page app": No
#   - "overwrite dist/index.html": No
firebase deploy --only hosting
```

O site fica em `https://SEU-PROJETO.web.app`. Antes, troque em `index.html` as linhas `og:url` e `og:image` para esse endereço.

## 5. Publicar na Vercel (grátis)

Opção A — pelo site: suba esta pasta para um repositório no GitHub, entre em vercel.com → **Add New → Project** → importe o repositório e configure:

- Framework: **Vite**
- Build Command: `npm run build:raiz`
- Output Directory: `dist`

Opção B — pelo terminal:

```bash
npm install -g vercel
npm run build:raiz
vercel deploy dist --prod
```

Também troque `og:url` e `og:image` no `index.html` para o endereço novo.

## 6. GitHub Pages (onde está a prévia)

`npm run build` e envie o conteúdo de `dist/` para a branch `main` do repositório `polar-demo` (Settings → Pages → Deploy from a branch → `main` / root). O arquivo `.nojekyll` precisa estar junto.

---

## Estrutura

```
src/
  data/produtos.js      bebidas (preços de exemplo)
  data/polar.js         dados da loja (exemplos marcados)
  context/Loja.jsx      bebida selecionada, cores do tema e carrinho (salvo no aparelho)
  components/
    Navbar.jsx          faixa dourada com texto deslizando + menu
    Hero.jsx            topo: urso, POLAR, lata flutuando, troca de tema
    SeletorDeBebidas.jsx miniaturas clicáveis
    ProdutosEmDestaque.jsx "Mais pedidos"
    Carrinho.jsx        botão com contador + painel lateral + "Finalizar no WhatsApp"
    ComoPedir.jsx       3 passos com ícones que se desenham
    Entrega.jsx         horário, tempo médio, bairros, pagamento
    Rodape.jsx          logo, contatos, aviso +18, "Site de demonstração"
    BotaoWhatsApp.jsx   botão verde fixo no celular
    FundoAnimado.jsx    bolhas, partículas douradas, flocos, confete e fogos (desliga sozinho em aparelho fraco ou com "reduzir movimento")
```

Fontes (Anton, Russo One, Pacifico, Poppins) vêm dos pacotes `@fontsource` e são publicadas junto com o site (sem CDN).
