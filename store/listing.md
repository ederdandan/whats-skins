# Ficha da Chrome Web Store — WA Skins

Textos prontos para copiar no [Developer Dashboard](https://chrome.google.com/webstore/devconsole). Os limites de caracteres da loja estão indicados.

## Aba "Item da loja"

**Nome** (máx. 75): `WA Skins`

**Resumo / descrição curta** (máx. 132):

```
Layouts e paletas (Dracula, Monokai, Nord…) para o WhatsApp Web. Só visual: não lê nem envia mensagens.
```

**Descrição detalhada** (PT-BR):

```
Deixe o WhatsApp Web com a sua cara. O WA Skins muda as cores e a posição dos painéis com um clique, sem recarregar a página.

5 LAYOUTS
• Original: as posições de sempre, só com as cores novas.
• Foco: a lista vira um trilho de fotos e a conversa fica centralizada, com caixa de texto em pílula.
• Linha do tempo: lista de conversas à direita e uma linha central atravessando o chat.
• IDE: mensagens como linhas numeradas de código, prompt de terminal e barra de status.
• Janela retrô: visual de desktop dos anos 90, com conversa no estilo IRC.

12 PALETAS
Dracula, Monokai, One Dark, Tokyo Night, Catppuccin Mocha, Gruvbox, Nord, Solarized Dark, Solarized Light, Fósforo verde e Âmbar CRT (com efeito de monitor antigo), além de uma paleta personalizada com 11 cores editáveis.

PRIVACIDADE NA TELA
• Desfoque de mensagens, lista de conversas e fotos (passe o mouse para revelar).
• Desfoque automático quando você troca de janela.
• Atalho Alt+Shift+P para esconder tudo na hora.

MAIS
• Ocultar fotos de perfil, modo compacto e papel de parede limpo ou pontilhado.
• Escolha de fonte e tamanho do texto das mensagens.
• Contraste ajustado automaticamente para leitura confortável.
• Exportar e importar suas configurações.
• Atalho Alt+Shift+S para ligar e desligar.

SEGURO PARA A SUA CONTA
O WA Skins atua apenas na aparência. Ele não lê, não envia e não intercepta mensagens, não faz requisições de rede e não automatiza nenhuma ação. Suas preferências ficam só no seu navegador.

Código aberto: https://github.com/ederdandan/whats-skins

Projeto independente, sem afiliação com WhatsApp ou Meta. "WhatsApp" é marca registrada de seus respectivos donos.
```

**Descrição detalhada** (EN, opcional: adicione o idioma "English" no painel):

```
Make WhatsApp Web yours. WA Skins changes colors and panel layout with one click, no page reload.

5 LAYOUTS: Original, Focus (avatar rail + centered chat), Timeline (chat list on the right + center line), IDE (numbered message lines, terminal prompt, status bar) and Retro Window (90s desktop, IRC-style transcript).

12 PALETTES: Dracula, Monokai, One Dark, Tokyo Night, Catppuccin Mocha, Gruvbox, Nord, Solarized Dark/Light, Phosphor Green and Amber CRT, plus a fully custom palette.

ON-SCREEN PRIVACY: blur messages, chat list and photos (hover to reveal), auto-blur when you switch windows, Alt+Shift+P to hide everything instantly.

SAFE FOR YOUR ACCOUNT: visual only. WA Skins never reads, sends or intercepts messages, makes no network requests and automates nothing. Settings stay in your browser.

Open source: https://github.com/ederdandan/whats-skins

Independent project, not affiliated with WhatsApp or Meta. "WhatsApp" is a trademark of its respective owners.
```

**Categoria**: Acessibilidade (alternativa: Ferramentas do desenvolvedor)

**Idioma**: Português (Brasil)

**Imagens** (pasta `store/`):

| Campo | Arquivo | Tamanho |
|---|---|---|
| Ícone | `icons/icon128.png` | 128×128 |
| Capturas de tela | `store/screenshot-*.png` | 1280×800 |
| Bloco promocional pequeno | `store/promo-440x280.png` | 440×280 |

**Site oficial**: `https://github.com/ederdandan/whats-skins`

**URL de suporte**: `https://github.com/ederdandan/whats-skins/issues`

## Aba "Privacidade"

**Finalidade única**:

```
Personalizar a aparência do WhatsApp Web (cores, posição dos painéis e desfoque visual de privacidade). A extensão atua apenas em CSS e atributos visuais.
```

**Justificativa de permissões**:

| Permissão | Texto |
|---|---|
| `storage` | `Salva as preferências de aparência do usuário (layout, paleta, fonte, opções de desfoque) localmente no navegador.` |
| Host `https://web.whatsapp.com/*` | `Necessário para injetar o CSS do tema e os atributos visuais apenas na página do WhatsApp Web. A extensão não roda em nenhum outro site e não lê nem altera o conteúdo das mensagens.` |

**Usa código remoto?** Não.

**Uso de dados**: não marque nenhuma categoria de dados coletados. Marque as três declarações:
- Não vendo nem transfiro dados de usuários para terceiros fora dos casos de uso aprovados.
- Não uso nem transfiro dados para finalidades não relacionadas à finalidade única do item.
- Não uso nem transfiro dados para determinar capacidade de crédito ou para empréstimos.

**URL da política de privacidade**: `https://ederdandan.github.io/whats-skins/privacy` (depois de ativar o GitHub Pages, veja abaixo).

## Antes de enviar

1. Ative o GitHub Pages: repositório > **Settings** > **Pages** > *Source*: `Deploy from a branch`, *Branch*: `main`, pasta `/docs`. Em ~1 minuto a política fica em `https://ederdandan.github.io/whats-skins/privacy`.
2. Gere o pacote: `pwsh ./build.ps1` → `dist/wa-skins-<versão>.zip`.
3. No painel: **Novo item** > envie o zip > preencha as abas com os textos acima.
4. Visibilidade sugerida para a primeira versão: **Não listado** (só quem tem o link instala). Depois de validar, mude para **Público**.

## Riscos de reprovação e como foram tratados

| Risco | Tratamento |
|---|---|
| Uso da marca "WhatsApp" | Nome sem a marca; descrição usa "para o WhatsApp Web" e traz o aviso de não afiliação. |
| Ícone parecido com o logo do WhatsApp | O ícone atual é um balão de fala verde/roxo/azul sem telefone. Risco moderado: se a revisão reclamar, troque por um símbolo neutro (pincel, paleta). |
| Permissão de host | Restrita a um único domínio, com justificativa e política de privacidade. |
| Dados pessoais nas capturas | Capturas feitas com o modo privacidade ligado (mensagens, lista e fotos desfocadas). |
