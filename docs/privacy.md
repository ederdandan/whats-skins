---
title: Política de Privacidade — WA Skins
---

# Política de Privacidade — WA Skins

Última atualização: 29 de novembro de 2026

O **WA Skins** é uma extensão para o Google Chrome que altera somente a aparência do WhatsApp Web (cores, posição dos painéis e efeitos visuais). Esta política explica quais dados a extensão usa.

## Resumo

- A extensão **não coleta, não armazena remotamente, não vende e não compartilha** nenhum dado pessoal.
- A extensão **não lê, não envia e não modifica** o conteúdo das suas mensagens.
- A extensão **não faz nenhuma requisição de rede**.

## Dados armazenados

A extensão guarda apenas as suas **preferências de aparência** (layout, paleta de cores, fonte, opções de privacidade visual) usando `chrome.storage.local`. Esses dados ficam somente no seu navegador e são apagados quando a extensão é removida.

O botão **Exportar** da página de configurações gera um arquivo JSON com essas mesmas preferências e o salva no seu computador. Nada é enviado para fora.

## Permissões

| Permissão | Para que serve |
|---|---|
| `storage` | Salvar as preferências de aparência no próprio navegador. |
| Acesso a `https://web.whatsapp.com/*` | Aplicar o tema (CSS e atributos visuais) apenas nessa página. A extensão não roda em nenhum outro site. |

## Conteúdo da página

Para montar os layouts, a extensão adiciona atributos visuais (`data-wa-*`) e variáveis de estilo à página do WhatsApp Web. Nos layouts "IDE" e "Janela retrô", o CSS exibe o horário e o remetente que o próprio WhatsApp já coloca em cada mensagem (atributo `data-pre-plain-text`). Essa informação é apenas exibida na tela; nunca é copiada, guardada ou transmitida.

## Terceiros

A extensão não usa serviços de análise, anúncios, rastreadores nem bibliotecas externas.

## Afiliação

O WA Skins é um projeto independente, sem afiliação, patrocínio ou endosso do WhatsApp LLC ou da Meta Platforms, Inc. "WhatsApp" é marca registrada de seus respectivos donos.

## Contato

Dúvidas ou solicitações: abra uma issue em <https://github.com/ederdandan/whats-skins/issues>.

## Alterações

Mudanças nesta política serão publicadas nesta página, com a data de atualização acima.
