# Mono

Página de novo separador para o **LibreWolf**, estilo TUI monocromática, local-first. Sem servidor, sem telemetria, sem dependências, sem build step.

Layout de referência em [`docs/preview.txt`](docs/preview.txt).

## O que tem

- **Pesquisa web** com seletor de motor (Brave, Google, DuckDuckGo, Startpage, Qwant). Nada é enviado sem submeteres.
- **Relógio** com fuso IANA explícito (funciona com o RFP do LibreWolf), 12/24 h, segundos, semana ISO e dia do ano.
- **Bookmarks locais**: adicionar nome + URL, abrir em nova aba, remover. Guardados localmente em IndexedDB.
- **Wallpapers locais**: upload, compressão para WebP, galeria, aplicar/apagar.
- **Imagem diária da Wikimedia**, com cache local e fallback offline.
- **Regra anti-conflito**: ao aplicares um wallpaper próprio, a imagem diária é suspensa; ao removeres, volta.
- **Player YouTube** opcional e desligado por defeito: pesquisa por API key gratuita, resultados em texto, embed `youtube-nocookie` e modo **áudio só** (oculta o vídeo).
- **Chat AI** opcional e desligado por defeito (Groq/OpenRouter/Gemini), com chave guardada localmente.
- **Painel de privacidade** com matriz de pedidos e botão de emergência.
- **Command bar** tipo TUI e atalhos de teclado.
- **Idioma**: Português / English (Definições → Interface).
- **Assinatura visual**: preto/cinza/branco, bordas de 1px, `tabular-nums`, scanlines opcionais.

## Instalação

### 1. Permitir XPI local não assinado

```bash
cd ~/Projects/mono-newtab
./scripts/install.sh
```

Isto acrescenta `defaultPref("xpinstall.signatures.required", false);` a `~/.config/librewolf/librewolf/librewolf.overrides.cfg` (com backup). Reinicia o LibreWolf.

### 2. Empacotar

```bash
./scripts/package.sh
```

Gera `dist/mono-newtab.xpi` e valida o conteúdo.

### 3. Instalar

1. `about:addons`
2. Roda dentada → **Install Add-on From File…**
3. Escolhe `dist/mono-newtab.xpi`
4. Abre um novo separador → **Keep changes**

### Desenvolvimento

1. `about:debugging#/runtime/this-firefox`
2. **Load Temporary Add-on…**
3. Escolhe `manifest.json`

Alterações a ficheiros JS/CSS exigem recarregar a extensão temporária.

## Utilização

No primeiro arranque, confirma o **fuso horário** e o consentimento da **imagem diária**.

### Atalhos

| Tecla | Ação |
|---|---|
| `?` | ajuda |
| `s` | definições |
| `p` | privacidade |
| `u` | upload |
| `g` | galeria |
| `d` | ligar/desligar imagem diária |
| `m` | focar pesquisa do player |
| `w` | focar painel wallpaper |
| `:` | barra de comando |
| `Esc` | fechar / parar player |

### Comandos

```text
:help          :settings      :privacy
:gallery       :upload        :daily [on|off]
:yt            :audio         :stop
:reload        :clear-daily
```

## YouTube (opcional)

O módulo está **desligado por defeito**. Para pesquisar dentro da página precisas de uma API key gratuita da YouTube Data API v3. Passo a passo em [`docs/YOUTUBE_API.md`](docs/YOUTUBE_API.md).

Sem key, podes colar links/IDs do YouTube ou do YouTube Music. Playlists também funcionam.

O erro **153 (Video player configuration error)** acontece quando o YouTube não recebe um cabeçalho `Referer`. Numa página de extensão isso não é gerado automaticamente, por isso o pacote inclui `rules.json`, que define `Referer: https://www.youtube-nocookie.com/` apenas para o iframe do player, e a CSP autoriza explicitamente `frame-src https://www.youtube-nocookie.com`. Se usares filtros muito agressivos, cria uma exceção para esse domínio.

> Com o YouTube ativo, a Google vê o teu IP e os vídeos/pesquisas. O `youtube-nocookie` reduz cookies, mas não elimina tracking. É por isso que o módulo é explícito, desligável e marcado como `EXTERNO`.

## Privacidade

Ver [`docs/PRIVACIDADE.md`](docs/PRIVACIDADE.md).

Resumo:

- Núcleo: 0 pedidos de rede.
- Imagem diária: 1–2 pedidos/dia à Wikimedia (quando ativa).
- YouTube/Chat AI: só quando ativas o módulo e usas.
- Bookmarks/wallpapers/definições: guardados localmente (IndexedDB/local), sem sync externo.
- Sem cookies de tracking próprios, sem telemetria, sem fontes externas, sem thumbnails remotas.

## Estrutura

```text
mono-newtab/
├── manifest.json
├── newtab.html
├── rules.json          # Referer do iframe do YouTube (erro 153)
├── css/tui.css
├── js/
│   ├── app.js        # arranque, definições, diálogos, atalhos
│   ├── db.js         # IndexedDB
│   ├── clock.js      # relógio com fuso explícito
│   ├── wallpaper.js  # uploads, galeria, regra custom/diária
│   ├── daily.js      # Wikimedia + cache
│   ├── youtube.js    # pesquisa + embed
│   ├── chat.js       # chat AI (opcional)
│   ├── bookmarks.js  # bookmarks locais
│   ├── i18n.js       # PT/EN
│   └── util.js       # compressão, datas, parsing de links
├── icons/icon.svg
├── scripts/
│   ├── package.sh
│   └── install.sh
├── docs/
│   ├── PRIVACIDADE.md
│   └── YOUTUBE_API.md
└── dist/             # gerado por package.sh
```

## Requisitos

- LibreWolf recente (testado em 161), Firefox 128+.
- `python3` para empacotar.
- Nada de Node, bundlers, `zip` ou contas.

## Limitações conhecidas

- O LibreWolf força UTC via RFP; o relógio usa `Intl.DateTimeFormat` com `timeZone` explícito. Se uma versão futura bloquear isto, muda o fuso e verifica.
- O áudio do YouTube pára quando sais do novo separador, porque a página é destruída. Isto é comportamento do browser; para ouvir em segundo plano, mantém o separador aberto.
- A imagem diária da Wikimedia pode ser um retrato vertical; o `cover` corta. Usa `contain` se preferires a imagem inteira.
- `uBlock`/filtros agressivos podem bloquear o iframe do YouTube; adiciona exceção se necessário.
- XPI não assinado depende do pref `xpinstall.signatures.required`.
