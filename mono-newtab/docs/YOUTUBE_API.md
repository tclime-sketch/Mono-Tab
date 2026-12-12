# YouTube Data API — configuração

O player usa a **YouTube Data API v3** apenas para pesquisar. A reprodução é feita por um iframe `youtube-nocookie.com`. Não é a API privada do YouTube Music.

## Obter a key (gratuita, sem cartão)

1. Abre <https://console.cloud.google.com/>.
2. Cria um projeto (por exemplo `mono`).
3. **APIs & Services → Library → YouTube Data API v3 → Enable**.
4. **APIs & Services → Credentials → Create credentials → API key**.
5. Copia a key (`AIza…`).
6. Recomendado: **Edit API key → API restrictions → Restrict key → YouTube Data API v3**.
   - Se quiseres restringir por HTTP referrer, a extensão usa um `moz-extension://` origin, que a Google pode não aceitar; nesse caso deixa sem restrição de referrer e mantém apenas a restrição de API.
7. Cola a key em **DEFINIÇÕES → YOUTUBE → API key** e usa **TESTAR**.

A key fica guardada em IndexedDB, no perfil local. Não é sincronizada.

## Quota

- Quota gratuita padrão: **10 000 unidades/dia**.
- Cada `search.list` custa **100 unidades**.
- Cada `videos.list` custa **1 unidade**.
- Na prática: ~99 pesquisas/dia com detalhes.
- Ao atingir a quota, a Google devolve erro 403 até ao dia seguinte (meia-noite do Pacífico).

## O que a pesquisa faz

- `search.list` com `type=video`, `videoCategoryId=10` (Música), `maxResults=12`.
- `videos.list` com `contentDetails,status` para duração e `embeddable`.
- Resultados só em texto: **sem thumbnails**, para não fazer pedidos extra.
- Vídeos sem incorporação mostram `SEM EMBED` e abrem no YouTube Music.

## Limitações

- A pesquisa é no catálogo YouTube, não exclusivamente no catálogo YouTube Music.
- Alguns vídeos têm embedding desativado por decisão do autor.
- A API e a quota podem mudar sem aviso; se falhar, o fallback é colar link/ID.
- Sem key, colar um link (`youtube.com/watch?v=…`, `youtu.be/…`, `music.youtube.com/…`, playlist) continua a funcionar.

## Fallback sem key

Cola na pesquisa:

```text
https://music.youtube.com/watch?v=VIDEO_ID
https://youtu.be/VIDEO_ID
https://www.youtube.com/playlist?list=LIST_ID
VIDEO_ID
```

Playlists são tocadas via `embed/videoseries?list=…`.
