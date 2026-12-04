# ResolvaTech — Site Institucional

Site institucional premium da ResolvaTech, agência de desenvolvimento de software.

## Stack

- **React** 19
- **TypeScript**
- **Vite** 7
- **Tailwind CSS** 4
- **Framer Motion** — Animações e transições

## Requisitos

- Node.js 18+
- npm 9+

## Instalação

```bash
npm install
```

## Desenvolvimento

```bash
npm run dev
```

O servidor de desenvolvimento inicia em `http://localhost:5173`.

## Build

```bash
npm run build
```

Os arquivos de produção são gerados na pasta `dist/`.

## Testes

```bash
npm test          # testes unitários (Vitest) — lógica de tempo / desbloqueio
npm run typecheck # verificação de tipos TypeScript
```

## Preview

```bash
npm run preview
```

## Deploy

O projeto está pronto para deploy em **Vercel**, Netlify ou qualquer plataforma que suporte sites estáticos.

### Vercel

```bash
npx vercel
```

Ou conecte o repositório diretamente no dashboard da Vercel.

## Estrutura

```
src/
├── App.tsx              # Composição principal
├── index.css            # Estilos globais e tema
├── main.tsx             # Entry point
├── components/
│   ├── Navbar.tsx       # Navegação fixa
│   ├── Hero.tsx         # Seção hero
│   ├── Manifesto.tsx    # Manifesto e contadores
│   ├── Services.tsx     # Serviços (4 cards)
│   ├── Process.tsx      # Timeline de processo
│   ├── Portfolio.tsx    # Projetos
│   ├── Recognition.tsx  # Números de reconhecimento
│   ├── Stack.tsx        # Tecnologias
│   ├── Testimonials.tsx # Depoimentos
│   ├── FinalCTA.tsx     # CTA final
│   ├── Footer.tsx       # Rodapé
│   ├── WhatsAppButton.tsx # Botão flutuante
│   └── ui.tsx           # Componentes reutilizáveis
└── data/
    └── index.ts         # Dados e constantes
```

## WhatsApp

O principal canal de conversão é o WhatsApp: **+55 93843-5630**

Todos os CTAs direcionam para `https://wa.me/55938435630` com mensagens contextuais pré-preenchidas.

## Personalização

- **Dados**: Edite `src/data/index.ts` para alterar serviços, projetos, depoimentos, stack e estatísticas.
- **Cores**: Edite as variáveis em `src/index.css` na seção `@theme`.
- **Conteúdo**: Cada seção é um componente independente em `src/components/`.

---

**ResolvaTech** — Problemas reais. Soluções sob medida.

## Secções sazonais — Natal 2026 & Ano Novo 2027

Duas experiências independentes, inseridas logo após o Hero (`#natal` e `#ano-novo`):

```
api/time.js                         # Edge Function Vercel: GET /api/time → { now }
src/seasonal/
├── time/angolaTime.ts              # fuso Africa/Luanda, instante de desbloqueio, contagem
├── time/trustedClock.ts            # hora confiável (servidor + relógio monotónico)
├── time/simulation.ts              # simulação de datas (APENAS em `npm run dev`)
└── hooks/useUnlockCountdown.ts     # estado bloqueado/desbloqueado, tique a cada segundo
src/components/seasonal/
├── christmas/                      # árvore SVG, presentes, neve (canvas), grinalda…
├── newyear/                        # cadeado, contagem, 2027 em 3D, fogos (canvas)…
├── shared/useAnimatedCanvas.ts     # loop canvas: pausa fora do ecrã, DPR limitado
└── seasonal.css                    # animações (apenas transform/opacity)
```

### Regras do desbloqueio do Ano Novo

- Desbloqueia em **01/01/2027 às 00:00 de Angola** (`Africa/Luanda`, UTC+1) = `2026-12-31T23:00:00Z`,
  independentemente do fuso configurado no dispositivo do visitante.
- A hora vem do servidor (`/api/time`, com compensação da latência; alternativa: cabeçalho HTTP `Date`)
  e avança com `performance.now()` — alterar o relógio do dispositivo **não** desbloqueia o conteúdo.
  Só se nenhuma fonte confiável responder (sem rede) é usado o relógio do dispositivo.
- Re-sincroniza a cada 10 min, ao voltar ao separador e quando deteta saltos de relógio / suspensão.
- O desbloqueio acontece ao vivo, sem recarregar a página; quem chega depois da data vê-o já desbloqueado.
- O conteúdo da celebração só é renderizado no DOM depois do desbloqueio.

### Simular datas (apenas desenvolvimento)

Com `npm run dev`, adicione `?ny-sim=` ao URL:

| URL                                           | Efeito                                   |
| --------------------------------------------- | ---------------------------------------- |
| `/?ny-sim=T-20`                               | 20 s antes da meia-noite → ver o desbloqueio ao vivo |
| `/?ny-sim=T+60`                               | 1 min depois → já desbloqueado            |
| `/?ny-sim=2026-12-25T20:00:00+01:00`          | qualquer data ISO                         |

Em produção (`npm run build`) este código é removido do bundle e o parâmetro é ignorado.
