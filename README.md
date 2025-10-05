# Aerocode CLI - LucasMarinsSantos

- Sistema de linha de comando para gestão de produção de aeronaves.

## Instalação

- npm install
- npm run build
- npm run start ou npm run dev(modo administrador)

## Usuários de Teste

**Administrador (acesso total):**
- Usuário: admin
- Senha: admin123

**Engenheiro (nível técnico):**
- Usuário: mateus.carneiro
- Senha: password

**Operador (nível operacional):**
- Usuário: murillo.neri
- Senha: password


### Administrador
- Gestão completa de aeronaves
- Gestão de peças e etapas
- Gestão de testes e relatórios
- Gestão de funcionários
- Estatísticas do sistema

### Engenheiro
- Gestão de aeronaves (sem exclusão)
- Gestão de etapas e associação de funcionários
- Gestão de testes
- Geração de relatórios
- Estatísticas

### Operador
- Visualização de aeronaves
- Gestão de peças
- Execução de testes
- Estatísticas

## Estrutura

Os dados são salvos em arquivos .txt na pasta "\src\data":
- aeronaves.txt
- funcionarios.txt  
- pecas.txt
- etapas.txt
- testes.txt
- src\data\relatorios