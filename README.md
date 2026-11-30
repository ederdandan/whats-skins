# WA Skins

Extensão para Google Chrome (Manifest V3) que muda o visual do **WhatsApp Web**: reposiciona os painéis (layouts) e troca as cores (paletas), inclusive com temas clássicos de editor de código como Dracula, Monokai e Tokyo Night.

Tudo acontece na camada visual. A extensão **não lê, não envia e não intercepta** mensagens, não faz requisições de rede e não automatiza nenhuma ação.

## Recursos

**Layouts**

| Layout | O que muda |
|---|---|
| Original | Mantém as posições do WhatsApp, troca só as cores |
| Foco | Lista vira um trilho de fotos (expande ao passar o mouse), conversa centralizada, composer em pílula, mensagens enviadas na cor de destaque |
| Linha do tempo | Lista de conversas à direita, linha central atravessando a conversa, nome do contato em fonte editorial |
| IDE | Mensagens como linhas numeradas de log com `[hora] Nome:`, prompt `➜ ~ $` na caixa de texto, barra de status no rodapé, fonte mono |
| Janela retrô | Janela com bisel 3D, barra de título e de status, transcrição no estilo IRC |

**Paletas**: Dracula, Monokai, One Dark, Tokyo Night, Catppuccin Mocha, Gruvbox, Nord, Solarized Dark, Solarized Light, Fósforo verde e Âmbar CRT (com scanlines), além de uma paleta **Personalizada** com 11 cores editáveis.

**Extras**

- Modo privacidade: desfoca mensagens, lista de conversas e fotos (passar o mouse revela), e opcionalmente desfoca tudo quando a janela perde o foco.
- Ocultar fotos de perfil, modo compacto, papel de parede (original, limpo ou pontilhado).
- Fonte (automática, sans, mono, serif) e tamanho do texto das mensagens.
- Cor de destaque própria sobre qualquer paleta.
- Exportar, importar e restaurar configurações (JSON).
- Contraste automático: o texto secundário é ajustado para no mínimo 4.5:1 (WCAG AA).

![Layout IDE com a paleta Dracula](store/screenshot-1-ide-dracula.png)

| Foco + Catppuccin | Linha do tempo + Nord | Janela retrô + Monokai |
|---|---|---|
| ![Foco](store/screenshot-2-foco-catppuccin.png) | ![Linha do tempo](store/screenshot-3-linha-do-tempo-nord.png) | ![Retrô](store/screenshot-4-retro-monokai.png) |

## Instalação (modo desenvolvedor)

1. Baixe ou clone este repositório:
   ```bash
   git clone https://github.com/ederdandan/whats-skins.git
   ```
2. Abra `chrome://extensions` e ligue o **Modo do desenvolvedor**.
3. Clique em **Carregar sem compactação** e escolha a pasta do projeto.
4. Abra ou recarregue o [WhatsApp Web](https://web.whatsapp.com).

Depois de alterar o código, clique em ↻ **Recarregar** na extensão em `chrome://extensions` e recarregue a aba do WhatsApp.

## Uso

- **Popup** (ícone na barra do Chrome): liga/desliga, layout, paleta, extras rápidos e privacidade.
- **Configurações** (engrenagem no popup): todas as opções, editor da paleta personalizada, exportar/importar.
- **Atalhos de teclado** (editáveis em `chrome://extensions/shortcuts`):

| Atalho | Ação |
|---|---|
| `Alt+Shift+S` | Ativar ou desativar as skins |
| `Alt+Shift+P` | Ligar ou desligar o modo privacidade |

As mudanças aparecem na hora, sem recarregar a página.

## Como funciona

```
popup / options / atalhos
        │  grava
        ▼
chrome.storage.local ──onChanged──► content.js (web.whatsapp.com)
                                       │
                                       ├─ atributos data-wa-* no <html>
                                       ├─ variáveis --wa-* e --WDS-* inline no <html>
                                       └─ marcas data-wa-col / data-wa-dir na estrutura
                                                   │
                                                   ▼
                                              themes.css
```

- **Cores**: o WhatsApp Web usa tokens de design `--WDS-*` definidos no `<html>` por uma classe gerada no build. O `content.js` grava os tokens equivalentes da paleta como **estilo inline** no `<html>`, que vence a classe, sem depender de nomes ofuscados. Cada cor também ganha a variante `-RGB` usada pelo WhatsApp em `rgba()`.
- **Estrutura**: o `content.js` marca as colunas (`data-wa-col="nav|side|main|drawer"`) a partir de `[data-testid="wa-web-main-screen"]` e cada mensagem com `data-wa-dir="in|out"`. Os layouts do `themes.css` usam só essas marcas e alguns `data-testid` estáveis.
- **SPA**: um `MutationObserver` com limite de frequência remarca o que o WhatsApp recriar ao trocar de conversa.

## Estrutura do projeto

| Arquivo | Papel |
|---|---|
| `manifest.json` | Manifest V3: permissões `storage` e host `web.whatsapp.com` |
| `shared.js` | Layouts, paletas, configurações padrão, geração de tokens, leitura/gravação |
| `content.js` | Aplica atributos e variáveis, marca a estrutura, sincroniza em tempo real |
| `themes.css` | Layouts, extras, privacidade e diagnóstico |
| `background.js` | Atalhos de teclado |
| `popup.*` | Acesso rápido |
| `options.*` | Configurações completas com pré-visualização |

## Diagnóstico

Se uma atualização do WhatsApp quebrar algo, ative **Configurações › Diagnóstico › Modo debug** e recarregue o WhatsApp. As colunas marcadas ficam contornadas, as mensagens recebidas e enviadas ganham um filete colorido, e o console (F12) mostra o grupo `[WA Skins] diagnóstico` com as colunas encontradas e as variáveis CSS nativas em uso.

## Limitações conhecidas

- No layout Linha do tempo, as gavetas de nova conversa e de perfil continuam abrindo pela esquerda.
- A lista de conversas é virtualizada (altura fixa por linha), por isso o modo compacto só aperta as mensagens.
- O logotipo "WhatsApp" no topo da lista mantém a cor original.
- O WhatsApp Web muda a estrutura com frequência; seletores podem precisar de ajuste após atualizações.

## Publicação na Chrome Web Store

1. Gere o pacote: `pwsh ./build.ps1` cria `dist/wa-skins-<versão>.zip` só com os arquivos da extensão.
2. Textos da ficha, justificativas de permissão e checklist: [store/listing.md](store/listing.md).
3. Imagens prontas em `store/`: 5 capturas 1280×800 (feitas com o modo privacidade ligado) e o bloco promocional 440×280.
4. Política de privacidade: [docs/privacy.md](docs/privacy.md), publicada via GitHub Pages em `https://ederdandan.github.io/whats-skins/privacy`.

## Privacidade e segurança

- Permissões mínimas: `storage` e acesso apenas a `https://web.whatsapp.com/*`.
- Nenhuma requisição de rede, nenhum dado sai do navegador.
- O único conteúdo lido da página é o atributo `data-pre-plain-text` (horário e remetente), exibido pelo próprio CSS nos layouts IDE e Retrô. Ele nunca é armazenado nem enviado.

Análise de UX e próximos passos: [docs/UX-ANALISE.md](docs/UX-ANALISE.md).

---

Projeto independente, sem afiliação, patrocínio ou endosso do WhatsApp LLC ou da Meta Platforms, Inc. "WhatsApp" é marca registrada de seus respectivos donos.
