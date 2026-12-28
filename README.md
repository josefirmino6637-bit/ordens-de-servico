# Controle de Ordens de Serviço

![Tela do projeto](print-tela.png)

![Tela do projeto](docs/screenshot.svg)

Sistema web simples para controlar as ordens de serviço de uma assistência técnica: celular, TV, notebook e outros aparelhos. Feito em HTML, CSS e JavaScript puro, sem bibliotecas.

Projeto de estudo e portfólio de José Firmino, motorista de ônibus em transição para tecnologia. Nasceu da experiência prática dele com manutenção em casa, com as ferramentas que tem: troca de tela de celular, barramento de LED e consertos de TV, SSD e memória em notebook.

## O que faz

- **Painel de resumo**: ordens abertas, em andamento, prontas para retirada e valor total a receber.
- **Nova ordem** com número automático (OS-0001, OS-0002...), cliente, telefone/WhatsApp, aparelho (celular, TV, notebook ou outro), marca/modelo, defeito relatado, valor do serviço, entrada/sinal, prazo previsto e status.
- **Fluxo de status**: recebido → em análise → aguardando peça → em conserto → pronto → entregue, com botão de avançar rápido em cada ordem.
- **Alerta de prazo**: ordem com prazo vencido ganha destaque vermelho e aparece no aviso do topo; prazo de hoje ou amanhã ganha destaque amarelo.
- **WhatsApp do cliente**: botão que abre a conversa com mensagem pronta — quando a ordem está pronta, avisa que pode retirar e informa o valor restante.
- **Busca** por cliente, aparelho ou número da ordem, sem precisar digitar acento, e **filtro por status** com contador "Mostrando X de Y".
- **Editar e excluir** (com confirmação) em "⋯ Mais opções", para a tela principal ficar limpa.
- **Exportar planilha CSV** no padrão do Excel brasileiro (separador `;`, decimais com vírgula).
- **Dados de exemplo** fictícios (6 ordens, telefones fictícios) que podem ser restaurados a qualquer momento.

## Como usar

Abra o arquivo `index.html` em qualquer navegador. Não precisa instalar nada nem de servidor.

## Limitações (sendo honesto)

- É um projeto de **estudo/portfólio**: os dados são fictícios e ficam salvos apenas no `localStorage` do navegador, ou seja, só naquele aparelho e navegador. Não é um sistema para uso real com dados de clientes de verdade.
- Não há login, nem compartilhamento entre aparelhos, nem impressão da ordem.
- O próximo passo natural seria ligar a um banco de dados de verdade (como fiz no projeto de controle de estoque com Firebase), com login do operador.

## Tecnologias

HTML5 · CSS3 · JavaScript · localStorage

## Autor

José Idelfonso Xavier Firmino — motorista de ônibus em transição para tecnologia.

- Portfólio: https://josefirmino6637-bit.github.io/meu-primeiro-projeto-web/
- LinkedIn: https://www.linkedin.com/in/jose-firmino-157981337
- GitHub: https://github.com/josefirmino6637-bit
