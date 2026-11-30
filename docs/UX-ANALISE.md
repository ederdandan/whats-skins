# Análise de UX — WA Skins v1.1

Revisão feita a partir do uso real no WhatsApp Web (nov/2026), do código do popup e da página de configurações, e de medições de contraste das paletas.

Cada item traz o problema, quem ele afeta, a recomendação e o status.

## Resumo

| # | Problema | Impacto | Status |
|---|---|---|---|
| 1 | Texto secundário com contraste abaixo de 4.5:1 em 9 de 11 paletas | Alto | Corrigido na v1.1 |
| 2 | Popup não avisava quando o WhatsApp Web não estava aberto | Alto | Corrigido na v1.1 |
| 3 | "Sem fotos" no layout Foco deixava o trilho vazio | Alto | Corrigido na v1.1 |
| 4 | Sem atalho para esconder a tela rápido (privacidade) | Médio | Corrigido na v1.1 |
| 5 | Popup sem foco visível para teclado | Médio | Corrigido na v1.1 |
| 6 | Trilho do Foco esconde a busca sem dar pista de que expande | Médio | Próximo passo |
| 7 | Desfoque "passe o mouse para revelar" não funciona em tela de toque | Médio | Próximo passo |
| 8 | Miniaturas de layout no popup são abstratas demais | Médio | Próximo passo |
| 9 | Barra de status do IDE mostra "● online" fixo | Baixo | Próximo passo |
| 10 | Sem primeira execução guiada | Baixo | Próximo passo |
| 11 | Linha do tempo: gavetas abrem do lado oposto à lista | Baixo | Limitação técnica |
| 12 | Scanlines CRT reduzem a legibilidade em uso longo | Baixo | Próximo passo |

## Detalhes

### 1. Contraste do texto secundário — corrigido

Paletas de editor usam a "cor de comentário" como texto secundário. No código ela é bonita; numa interface de chat ela vira prévia de mensagem, horário e status, que o usuário lê o tempo todo.

Medição do texto secundário sobre o painel (mínimo recomendado 4.5:1):

| Paleta | Antes | Paleta | Antes |
|---|---|---|---|
| One Dark | 2.5 | Catppuccin Mocha | 3.6 |
| Solarized Light | 2.2 | Nord | 3.9 |
| Tokyo Night | 2.9 | Gruvbox | 4.5 |
| Solarized Dark | 3.1 | Âmbar CRT | 4.6 |
| Dracula | 3.4 | Fósforo verde | 5.3 |
| Monokai | 3.4 | | |

O texto principal do Solarized Light também ficava em 4.4:1.

**Solução:** `shared.js` agora ajusta automaticamente os tokens de texto (`--WDS-content-default`, `--WDS-content-deemphasized` e afins) até atingir 4.5:1, aproximando a cor do texto principal. As cores originais continuam intactas nas partes decorativas (destaques, sintaxe do layout IDE). Também vale para a paleta personalizada, então o usuário não consegue criar uma combinação ilegível.

### 2. Feedback quando o WhatsApp Web não está aberto — corrigido

O popup dizia "Ativo no WhatsApp Web" mesmo sem nenhuma aba do WhatsApp aberta. O usuário mudava a paleta, não via nada acontecer e achava que a extensão estava quebrada.

**Solução:** o popup verifica se há aba do WhatsApp Web. Sem aba, o status vira "Ativo, mas o WhatsApp Web não está aberto" e aparece o botão **Abrir o WhatsApp Web**.

### 3. Conflito Foco + Sem fotos — corrigido

No layout Foco a lista vira um trilho só de fotos. Com "Sem fotos" ligado, o trilho ficava vazio e não havia como saber qual conversa era qual.

**Solução:** no Foco, "Sem fotos" deixa de valer para a lista (continua valendo para o cabeçalho e a navegação). Para esconder fotos no Foco, o caminho certo é o desfoque de privacidade, que revela ao passar o mouse.

### 4. Atalho de privacidade — corrigido

Quem usa o WhatsApp no trabalho precisa esconder a tela em um segundo, sem abrir o popup.

**Solução:** `Alt+Shift+P` liga ou desliga o desfoque de mensagens, lista e fotos de uma vez. `Alt+Shift+S` liga ou desliga as skins. Ambos editáveis em `chrome://extensions/shortcuts`.

### 5. Navegação por teclado no popup — corrigido

Botões de layout, paleta e pílulas não mostravam foco, então quem navega com Tab não sabia onde estava.

**Solução:** contorno de foco na cor de destaque em botões, seletores e no interruptor. Transições desligadas quando o sistema pede movimento reduzido.

### 6. Descoberta do trilho expansível (Foco)

O trilho esconde a busca e os filtros. Nada indica que passar o mouse expande a lista, e a busca (`Ctrl+Alt+/` no WhatsApp) fica "sumida".

**Recomendação:** mostrar uma dica única na primeira vez que o Foco for ativado ("Passe o mouse no trilho para ver nomes e buscar") e manter um ícone de lupa visível no topo do trilho.

### 7. Privacidade em telas de toque

"Passe o mouse para revelar" não existe em notebooks com tela de toque usados só com o dedo.

**Recomendação:** revelar também ao tocar e segurar (`:active`), e oferecer a opção "revelar só com Alt pressionado" para quem quer mais segurança contra revelações acidentais com o mouse.

### 8. Miniaturas de layout no popup

As miniaturas são retângulos abstratos de 44×28px. Foco e Original ficam quase iguais, e o nome do layout sozinho não explica a diferença.

**Recomendação:** mostrar a descrição curta do layout ao passar o mouse (já existe em `title`, mas o atraso do tooltip nativo é longo) ou exibir a descrição abaixo da grade para o layout em foco, como já é feito para o selecionado.

### 9. Status falso no IDE

A barra de status do layout IDE mostra "● online" sempre. Isso pode ser lido como o status real do contato.

**Recomendação:** trocar por informação verdadeira e neutra (nome da paleta e "WA Skins") ou deixar o usuário escolher o texto.

### 10. Primeira execução

Na instalação o usuário cai no layout Original com Dracula, que muda pouco. Quem não abrir o popup pode achar que a extensão "só escureceu" o WhatsApp.

**Recomendação:** abrir a página de configurações na instalação (`chrome.runtime.onInstalled`) com uma vitrine dos 5 layouts e um botão "Experimentar no WhatsApp".

### 11. Gavetas na Linha do tempo

As gavetas de nova conversa e perfil são sobrepostas e posicionadas pelo WhatsApp na esquerda, enquanto a lista foi para a direita.

**Situação:** limitação técnica sem solução segura só com CSS. Registrado no README.

### 12. Fadiga visual no CRT

As scanlines e o brilho das paletas Fósforo e Âmbar são marcantes mas cansam em sessões longas.

**Recomendação:** controle de intensidade (0–100%) no lugar do liga/desliga atual.

## Próximas evoluções sugeridas

1. **Agendamento automático:** paleta clara de dia e escura à noite, seguindo o horário ou o tema do sistema.
2. **Perfis rápidos:** salvar combinações (ex.: "Trabalho" = IDE + privacidade; "Casa" = Foco + Catppuccin) e trocar com um clique.
3. **Compartilhar tema:** exportar só a paleta personalizada como código curto para colar em outro navegador.
4. **Testes visuais automatizados:** uma página HTML local que reproduz a estrutura do WhatsApp Web para validar os seletores após cada atualização sem precisar da conta real.
