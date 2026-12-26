# Respiro Digital

Aplicativo web de respiração guiada, meditação curta e pausas no uso do celular.

Projeto da disciplina Atividade Extensionista II: Tecnologia Aplicada à Inclusão Digital – Projeto, de Análise e Desenvolvimento de Sistemas da Uninter. Continua a proposta "Aplicativo de Meditação e Controle de Estresse Digital", da Atividade Extensionista I.

**Autor:** Felipe Dillenburg Mafalda

**ODS:** 3 (Saúde e Bem-Estar) e 4 (Educação de Qualidade)

## Funcionalidades

- Respiração guiada de 1, 2 ou 3 minutos
- Meditação de 3 ou 5 minutos, com leitura em voz alta opcional
- Lembrete de pausa enquanto a página está aberta
- Dicas de uso consciente do celular
- Registro de acesso com autorização da pessoa

## Tecnologias

HTML, CSS e JavaScript, sem bibliotecas externas. O registro de acesso usa Google Apps Script e Google Planilhas.

## Arquivos

| Arquivo | Função |
|---|---|
| `index.html` | Telas do aplicativo |
| `estilo.css` | Aparência |
| `app.js` | Funcionamento |
| `config.js` | Endereços do registro e do formulário |
| `registro-acesso.gs` | Código que grava os acessos na planilha |

## Como testar

Baixe os arquivos na mesma pasta e abra `index.html` no navegador. Com `config.js` vazio, o app funciona em modo de teste e não registra acessos.

## Acessibilidade (Desenho Universal)

| Princípio | Como foi aplicado |
|---|---|
| Uso equitativo | Mesmo link para todos, no celular ou no computador, sem instalação |
| Uso flexível | Durações diferentes e orientação por texto ou voz |
| Uso simples e intuitivo | Uma tarefa por tela e linguagem direta |
| Informação perceptível | Contraste alto, letra maior, texto junto com a animação |
| Tolerância ao erro | Botões de parar e voltar |
| Baixo esforço físico | Poucos toques para começar um exercício |
| Dimensão e espaço para uso | Botões grandes, próprios para o toque |

## Privacidade

O app registra apenas o primeiro nome, a atividade e o horário, depois da autorização da pessoa. Os dados servem só para comprovar a atividade acadêmica.

## Aviso

O aplicativo apoia pausas do dia a dia e não substitui atendimento de saúde.
