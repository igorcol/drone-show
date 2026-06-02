# CONVENTIONS.md

**Convenções de código — Drone Show Platform**

> Padrões não são burocracia. São o que permite que qualquer dev (ou IA) entre no projeto e produza código consistente sem perguntar.

---

## TypeScript

- Tipagem explícita e rigorosa — sempre
- `any` não existe. `unknown` quando o tipo é realmente incerto
- Tipos e interfaces nomeados com clareza — sem atalhos
- Enums para conjuntos fechados de valores (`FormationType`, `ConflictSeverity`)

```ts
// ❌
const process = (data: any) => { ... }

// ✅
const process = (data: TrajectoryPoint[]) => { ... }
```

---

## Nomenclatura

- **Todo código em inglês:** variáveis, funções, interfaces, tipos, enums, arquivos
- **Naming descritivo é regra:** se o nome precisa de comentário pra ser entendido, o nome está errado
- **Classes:** PascalCase (`SimulationEngine`, `Drone`, `Trajectory`)
- **Funções e variáveis:** camelCase (`getPositionAt`, `smoothstep`, `isPlaying`)
- **Tipos e interfaces:** PascalCase com prefixo descritivo (`DroneConfig`, `CollisionReport`)
- **Constantes:** UPPER_SNAKE_CASE (`SAFETY_BUFFER`, `SAMPLE_COUNT`, `DURATION`)
- **Arquivos de módulo:** PascalCase (`SimulationEngine.ts`, `Drone.ts`)
- **Arquivos de componente React:** PascalCase (`DroneScene.tsx`, `DebugPanel.tsx`)
- **Arquivos de tipo:** camelCase com sufixo `.types.ts` (`simulation.types.ts`)

---

## Comentários

**Regra de ouro:** se o comentário só repete o que o código já diz, ele não existe.

**Todo arquivo começa com uma linha de contexto:**

```ts
// Motor da simulação — dono do loop de animação, clock e estado de playback. Coordena todos os drones.
```

**Comenta apenas decisões não óbvias:**

```ts
// ❌ repete o código
// Incrementa o progresso
this.progress += delta / this.duration;

// ✅ explica a decisão
// Clamp em 1 — evita ultrapassar o destino por frame longo
this.progress = Math.min(this.progress + delta / this.duration, 1);
```

```ts
// ❌ linguagem formal e longa
// Esta função realiza o cálculo da posição do drone ao longo da trajetória Bézier cúbica

// ✅ direto e só onde necessário
// Bézier cúbica: B(t) = (1-t)³P0 + 3(1-t)²tP1 + 3(1-t)t²P2 + t³P3
```

**Lingua dos comentários:** PT-BR (projeto brasileiro, equipe brasileira).

---

## Arquitetura de módulos

**Regra de dependência:** UI não conhece algoritmos. Algoritmos não conhecem UI.

```
✅ DroneScene → SimulationEngine → Drone
✅ SimulationEngine → CollisionDetector
❌ CollisionDetector → DroneScene
❌ Formation → Drone
```

**Interface pública estável:** qualquer módulo pode ter sua implementação substituída desde que mantenha a interface pública. `getPositionAt(progress)` é contrato — não quebra sem versionar.

**Dispose explícito:** todo objeto Three.js criado deve ter `dispose()` correspondente. Sem memory leak.

```ts
dispose(): void {
  this.mesh.geometry.dispose()
  ;(this.mesh.material as THREE.Material).dispose()
}
```

---

## Error Handling

- Erros sempre tipados — sem `catch (e: any)`
- `catch` vazio é crime — sempre trata ou relança com contexto
- Mensagens de erro que dizem exatamente o que aconteceu

```ts
// ❌
try {
  await fetchData();
} catch (e) {}

// ✅
try {
  await fetchData();
} catch (error) {
  throw new Error(
    `Failed to fetch trajectory data: ${error instanceof Error ? error.message : String(error)}`,
  );
}
```

---

## Git

**Conventional commits — sem negociação:**

```
feat:     nova feature
fix:      correção de bug
refactor: mudança de código sem feature ou fix
chore:    configuração, dependências, setup
docs:     documentação
test:     testes
```

**Atomic commits:** um commit = uma mudança coesa.

**Mensagem descritiva:** o que mudou e por quê — não "fix" ou "ajustes".

```bash
# ❌
git commit -m "ajustes"
git commit -m "fix"

# ✅
git commit -m "feat: add Hungarian Algorithm for optimal drone assignment"
git commit -m "fix: prevent trajectory accumulation on formation switch"
git commit -m "refactor: extract collision markers to SimulationEngine"
```

---

## Dependências

**Postura crítica antes de qualquer `npm install`:**

- Isso vale a dependência ou resolve com X linhas?
- Tamanho do bundle, manutenção ativa, licença, alternativa nativa

**Dependências atuais:**

- `three` + `@types/three` — core do produto, sem alternativa
- `next` + `typescript` — stack base

**Não instalar sem discussão:**

- Qualquer lib de UI (shadcn, radix, etc) — construímos UI simples e focada
- Qualquer lib de state management antes de precisar real
- Qualquer lib de animação — Three.js já resolve

---

## Performance

Só entra no assunto quando for necessário ou explicitamente pedido. Sem otimização prematura.

**Exceção:** Three.js tem armadilhas conhecidas que devem ser evitadas por padrão:

- Criar `new THREE.Vector3()` dentro do loop de animação — evitar, usar `.copy()` e `.set()`
- Não chamar `dispose()` em geometrias e materiais removidos da cena — sempre chamar
- Mais de ~1000 meshes individuais sem instanced mesh — monitorar

---

## Segurança

Projeto atual é client-side only — superfície de ataque pequena. Quando backend entrar:

- Inputs sempre validados no servidor
- Variáveis sensíveis nunca no client
- CORS configurado explicitamente

---

_Atualizado em: 2026 — Igor Colombini_
