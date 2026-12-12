# Privacidade

## Princípio

O núcleo do Mono não faz pedidos de rede. Ponto.

Não há fontes externas, CDNs, thumbnails, analytics, favicons remotos, sincronização ou telemetria. Todo o CSS e JavaScript vem empacotado na extensão. Os dados ficam em IndexedDB, dentro do perfil do teu LibreWolf.

## Matriz de pedidos

| Módulo | Quando | Pedidos | Quem vê |
|---|---|---|---|
| Interface, relógio, uploads, galeria | sempre | 0 | ninguém |
| Pesquisa Brave | ao submeter a barra de pesquisa | 1 navegação para Brave | Brave: IP, query, User-Agent |
| Imagem diária Wikimedia | 1×/dia ao abrir o separador | 1 JSON + 1 imagem | Wikimedia: IP, User-Agent |
| Pesquisa YouTube | por pesquisa | Google: IP, query, API key |
| Reprodução YouTube | por vídeo | Google: IP, vídeo |
| Chat AI | por mensagem | Groq / OpenRouter / Gemini: IP, mensagens, key |
| Lemmy | por pesquisa/feed | Instância Lemmy: IP, query |
| Fontes / CDNs / telemetria | nunca | 0 | ninguém |

## Medidas concretas

- CSP restritiva: sem scripts inline, sem `eval`, sem origens externas para scripts/estilos.
- `credentials: "omit"` e `referrerPolicy: "no-referrer"` nos pedidos de API feitos pela página (Wikimedia, Google Data API).
- O iframe do player usa `referrerPolicy: "strict-origin-when-cross-origin"`: o YouTube devolve erro 153 sem um `Referer`; a política restritiva evita enviar o URL completo do separador.
- Como a origem `moz-extension://` não produz um `Referer` HTTPS, uma regra `declarativeNetRequestWithHostAccess` define `Referer: https://www.youtube-nocookie.com/` **apenas** em pedidos `sub_frame` para `www.youtube-nocookie.com/embed/`. Não vê nem altera pedidos de outros sites.
- Cache-Control `no-store` nos pedidos; a persistência é feita por nós, localmente.
- Sem permissões de `cookies`, `history`, `tabs`, `webRequest` ou acesso a browsing. A única permissão de rede é `declarativeNetRequestWithHostAccess`, usada pela regra de `Referer` descrita acima.
- Host permissions limitadas a:
  - `api.wikimedia.org`
  - `upload.wikimedia.org`
  - `thumb.wikimedia.org`
  - `www.googleapis.com`
  - `www.youtube-nocookie.com` (necessária para definir o `Referer` do iframe via `declarativeNetRequest`; apenas quando o módulo externo está ativo)
- Iframe do YouTube: `youtube-nocookie.com`, sem thumbnails, sem conta, sem cookies de sessão iniciados pela página, carregado apenas depois de escolheres um vídeo, e descarregado no STOP.
- API key guardada apenas em IndexedDB local (não vai para o `localStorage`, não é sincronizada).
- O botão **DESLIGAR TUDO EXTERNO** desliga a imagem diária e o YouTube, limpa resultados e descarrega o iframe.

## Limites honestos

- **Wikimedia** vê o teu IP e o User-Agent quando a imagem diária é pedida. Não há forma de obter a imagem sem contactar o servidor. Se isso for inaceitável, desliga a imagem diária; o resto funciona offline.
- **YouTube** pertence à Google. `youtube-nocookie` reduz cookies e tracking entre sites, mas não esconde o teu IP nem os vídeos/pesquisas. Com o módulo ativo, "zero tracking" deixa de ser uma afirmação verdadeira. É por isso que está desligado por defeito e marcado como `EXTERNO`.
- **Rádio online** (não implementada) teria o mesmo problema de IP, mas sem Google.
- O LibreWolf e a rede (ISP, DNS) continuam a ver metadados normais de qualquer ligação.

## O que nunca é feito

- Não há identificadores de utilizador.
- Não há pedidos em segundo plano.
- Não há envio de wallpapers, definições ou histórico para lado nenhum.
- Não há "telemetria anónima" — nem anónima.
