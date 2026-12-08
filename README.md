# FinControl — Controle Financeiro Pessoal

O **FinControl** é uma aplicação web desenvolvida para auxiliar no gerenciamento de gastos pessoais, permitindo cadastrar despesas, organizar categorias e acompanhar informações financeiras por meio de um dashboard interativo.

O projeto foi desenvolvido com foco na integração entre front-end, banco de dados, autenticação de usuários e publicação em produção.

## ✨ Funcionalidades

- Cadastro e autenticação de usuários.
- Recuperação de senha.
- Cadastro, edição e exclusão de gastos.
- Criação e gerenciamento de categorias.
- Armazenamento persistente dos dados.
- Dashboard com indicadores financeiros.
- Visualização de informações por meio de gráficos.
- Separação dos dados de cada usuário.

## 🛠️ Tecnologias utilizadas

| Tecnologia | Aplicação |
|---|---|
| HTML5 | Estrutura da aplicação |
| CSS3 | Estilização e responsividade |
| JavaScript | Lógica e funcionalidades |
| Vite | Build e ambiente de desenvolvimento |
| Supabase Auth | Autenticação de usuários |
| PostgreSQL | Banco de dados |
| Supabase RLS | Controle de acesso aos dados |
| Git e GitHub | Versionamento |
| GitHub Actions | Automação de verificações |
| Vercel | Hospedagem e publicação |

## 🔐 Segurança e banco de dados

A aplicação utiliza Supabase para autenticação e armazenamento dos dados.

Foram implementadas políticas de Row Level Security (RLS), permitindo restringir o acesso aos registros de acordo com o usuário autenticado.

Cada usuário possui seus próprios gastos e categorias, evitando que os dados de contas diferentes sejam compartilhados indevidamente.

## 🔄 Integração contínua e publicação

O projeto utiliza GitHub Actions para executar verificações automatizadas após alterações no repositório.

O fluxo realiza:

- Instalação das dependências.
- Análise estática do código com ESLint.
- Geração do build de produção.

A aplicação é publicada na Vercel, que realiza o processo de build e disponibiliza a versão atualizada do projeto.

## 📚 Aprendizados

Durante o desenvolvimento, foram trabalhados conceitos de:

- Desenvolvimento de aplicações web.
- Integração entre front-end e serviços de back-end.
- Modelagem e manipulação de banco de dados.
- Autenticação e autorização.
- Segurança de dados com RLS.
- Versionamento de código.
- Automação de processos com GitHub Actions.
- Build e deploy de aplicações.

---

**Desenvolvido por Artur Nunes**

GitHub: https://github.com/ArturNunes-cmd
