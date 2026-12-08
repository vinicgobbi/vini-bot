# Vini-bot

Bot de Discord feito com [TypeScript](https://www.typescriptlang.org/) e [discord.js](https://discord.js.org/), com banco de dados MySQL/MariaDB via [Drizzle ORM](https://orm.drizzle.team/).

É a reescrita da antiga versão em Python (discord.py). Todos os comandos foram mantidos, e o banco passou a guardar:

- os links do comando `docs` (populado a partir de [data/languages.json](data/languages.json));
- o prefixo de cada servidor (comando `prefixo`);
- o histórico de uso dos comandos;
- o estado da sincronização dos slash commands.

## Requisitos

- [Node.js](https://nodejs.org/) 22 ou superior
- [pnpm](https://pnpm.io/)
- MySQL 8 ou MariaDB (para desenvolvimento, o `docker-compose.yml` sobe um MySQL)
- Um token de bot, obtido no [site de desenvolvedores do Discord](https://discord.com/developers/applications). Na aba **Bot**, ative a opção **Message Content Intent** (necessária para os comandos com prefixo).

## Como rodar

1. Copie `.env.example` para `.env` e preencha `DISCORD_TOKEN` e as variáveis `DB_*`.
2. Suba o banco (se não tiver um): `docker compose up -d`
3. Instale as dependências: `pnpm install`
4. Rode em modo de desenvolvimento: `pnpm dev`

Em produção: `pnpm build` e `pnpm start`.

As migrations são aplicadas automaticamente ao iniciar o bot. Os slash commands são sincronizados com o Discord sempre que alguma definição muda; para forçar, o dono do bot pode enviar `!sync`.

### Configuração (`.env`)

| Variável        | Descrição                                               |
| --------------- | ------------------------------------------------------- |
| `DISCORD_TOKEN` | Token do bot (obrigatório)                              |
| `PREFIX`        | Prefixo padrão dos comandos de texto, padrão `!`        |
| `GITHUB_TOKEN`  | Opcional, aumenta o limite de consultas à API do GitHub |
| `DB_HOST`       | Host do banco, padrão `localhost`                       |
| `DB_PORT`       | Porta do banco, padrão `3306`                           |
| `DB_NAME`       | Nome do banco (obrigatório)                             |
| `DB_USER`       | Usuário do banco (obrigatório)                          |
| `DB_PASSWORD`   | Senha do banco (obrigatória)                            |

## Comandos

Todos funcionam como slash command (`/ping`) e com o prefixo (`!ping`) ou mencionando o bot. Use `/ajuda` para ver a lista completa.

| Comando                    | Descrição                                                         |
| -------------------------- | ----------------------------------------------------------------- |
| `ola`                      | Um cumprimento do bot                                             |
| `avatar [membro]`          | Mostra o avatar de alguém                                         |
| `dado`                     | Joga um dado de 6 lados                                           |
| `ping`                     | Mostra a latência do bot                                          |
| `sabio <pergunta>`         | O sábio responde sua pergunta                                     |
| `docs <linguagem>`         | Link da documentação oficial de uma linguagem                     |
| `github <usuario>`         | Informações de um perfil do GitHub                                |
| `repo <usuario>/<repo>`    | Informações de um repositório do GitHub                           |
| `cep <cep>`                | Informações de um local pelo CEP                                  |
| `prefixo [novo \| padrao]` | Mostra ou altera o prefixo do servidor (exige Gerenciar Servidor) |

## Desenvolvimento

| Script             | O que faz                                              |
| ------------------ | ------------------------------------------------------ |
| `pnpm dev`         | Roda o bot recarregando a cada alteração               |
| `pnpm typecheck`   | Verifica os tipos                                      |
| `pnpm lint`        | ESLint                                                 |
| `pnpm format`      | Prettier                                               |
| `pnpm db:generate` | Gera uma migration após alterar `src/db/schema.ts`     |
| `pnpm db:migrate`  | Aplica as migrations sem iniciar o bot                 |
| `pnpm db:seed`     | Insere/atualiza as linguagens de `data/languages.json` |
| `pnpm db:studio`   | Abre o Drizzle Studio para ver os dados                |

### Adicionando um comando

Crie um arquivo em `src/commands/<categoria>/` exportando `defineCommand({...})` e registre-o em `src/commands/index.ts`. O mesmo código atende ao slash command e ao comando de prefixo.

## Exemplos de uso

### Dado

![](/exemplos/dado.png)

### Sabio

![](/exemplos/sabio.png)

### Github

![](/exemplos/github.png)
