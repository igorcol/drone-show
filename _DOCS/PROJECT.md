# PROJECT.md

**Contexto de negócio e produto — Drone Show Platform**

---

## O que é

Software puro (modelo SaaS) para criação, coreografia e simulação de drone light shows. Vendemos/licenciamos a plataforma para empresas que já possuem frota — não tocamos em hardware.

O produto central é um **editor de show com simulação 3D no browser**: o cliente protótipa a coreografia completa, visualiza em tempo real, valida colisões, e exporta o show pronto para execução nos drones.

---

## Quem compra

**Empresas de drone show** — não o público final, não governos, não eventos diretamente.

Perfil do comprador:

- Já tem frota de drones (50–1000 unidades)
- Opera shows para clientes (marcas, eventos, governos)
- Hoje usa software caro, limitado ou interno
- Precisa de: velocidade de prototipagem, validação de colisão, export compatível com o hardware

Mercados primários: **Europa, Oriente Médio, Brasil**

---

## Modelo de negócio

- **Licenciamento SaaS** — mensalidade ou por show
- Custo marginal de novo cliente: próximo de zero
- Margem alta porque é software puro

**Referência de mercado:**

- Shows comerciais vendem por $500k – $2M por evento
- Software que viabiliza a operação tem poder de precificação alto
- Concorrentes diretos: Skybrush (open source, limitado), Verge Aero (fechado, caro), soluções internas

---

## O que NÃO construir agora

| Item                                 | Por quê não                                                          |
| ------------------------------------ | -------------------------------------------------------------------- |
| Firmware próprio                     | PX4 existe e funciona. Armadilha de tempo.                           |
| Telemetria ao vivo durante o show    | Show real é pré-programado. Ao vivo é frágil a latência.             |
| Multi-tenant complexo                | Problema de daqui 12 meses.                                          |
| Compliance automatizado (ANAC/DECEA) | Importante, mas não trava a primeira venda.                          |
| Minimum-snap trajectory              | Bézier é suficiente agora. Entra quando o Collision Detector exigir. |
| Hardware próprio                     | Fora do escopo — somos software.                                     |
| Mobile app                           | Browser é o produto. Mobile não adiciona valor agora.                |

---

## Fase atual

Exploração técnica com olho fixo em produto comercial real.

**Simulador funcional com:**

- Multi-drone com cores independentes
- Formações geométricas (círculo, linha, grid)
- Hungarian Algorithm para assignment ótimo
- Bézier curves + velocity profiling
- Collision detector com dois níveis de severidade
- Debug panel (trajectories, collision points, flat colors)
- Arquitetura modular pronta para escalar

**Próxima entrega:** Keyframes — encadeamento de formações em sequência temporal. É o que transforma o simulador em um show real.

---

## Primeiro cliente piloto

Meta: uma empresa de drone show que usa o simulador para prototipar e validar um show real antes de voar.

Critério de sucesso: o cliente consegue criar uma sequência de formações, validar colisões, e exportar o show — sem nossa ajuda.

---

_Atualizado em: 2026 — Igor Colombini_
