# \_DOCS

**Documentação como contexto — Drone Show Platform**

> Esta pasta é o contexto que qualquer dev ou IA precisa ler antes de contribuir com o projeto. Não é documentação de usuário — é documentação de decisão.

---

## Como usar em sessões de IA (Claude, Cursor, etc.)

**Cole no início de qualquer nova sessão:**

```
Leia os arquivos em _DOCS/ nesta ordem antes de responder qualquer coisa:
1. DOMAIN.md       — o que é drone show e como funciona
2. PROJECT.md      — contexto de negócio e o que NÃO construir
3. ARCHITECTURE.md — estrutura de módulos e dependências
4. DECISIONS.md    — decisões tomadas e alternativas rejeitadas
5. ROADMAP.md      — onde estamos e o que vem a seguir
6. CONVENTIONS.md  — padrões de código e git
```

**Por que isso importa:** sem contexto, a IA vai sugerir Unity, firmware próprio, Zustand, Redux, ou qualquer coisa que já foi deliberadamente descartada. Com contexto, ela vira sócio.

---

## Índice

| Arquivo           | O que contém                                                                          |
| ----------------- | ------------------------------------------------------------------------------------- |
| `DOMAIN.md`       | Conhecimento de domínio — como drone show funciona, glossário, algoritmos, protocolos |
| `PROJECT.md`      | Contexto de negócio — o que é, quem compra, o que NÃO construir agora                 |
| `ARCHITECTURE.md` | Estrutura técnica — pastas, módulos, dependências, princípios                         |
| `DECISIONS.md`    | ADRs — decisões tomadas com contexto, alternativas rejeitadas e consequências         |
| `ROADMAP.md`      | Fases — o que está feito, o que vem a seguir, o que não entra                         |
| `CONVENTIONS.md`  | Padrões — TypeScript, nomenclatura, comentários, git, dependências                    |

---

## Ordem de leitura recomendada

```
DOMAIN → PROJECT → ARCHITECTURE → DECISIONS → ROADMAP → CONVENTIONS
```

**DOMAIN primeiro** porque tudo assume o vocabulário e os conceitos lá definidos.
**DECISIONS antes de ROADMAP** porque o roadmap referencia decisões já tomadas.

---

## Regra de atualização

**Sempre que:**

- Uma decisão arquitetural for tomada → adicionar ADR em `DECISIONS.md`
- Uma fase for concluída → atualizar `ROADMAP.md`
- Um novo módulo for criado → atualizar `ARCHITECTURE.md`
- Uma convenção for estabelecida ou quebrada → atualizar `CONVENTIONS.md`

**Docs desatualizados são piores que sem docs** — criam contexto errado.

---

_Drone Show Platform — Igor Colombini — 2026_
