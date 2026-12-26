# Oracle Password Encryptor

Aplicação web 100% frontend para criptografar senhas utilizadas em conexões ODBC com banco de dados Oracle. Todo o processamento criptográfico ocorre exclusivamente no navegador: nenhuma senha é enviada, salva ou registrada em servidor.

**No ar:** https://oracle-password.bkappi.com

## Stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4 com tokens do Bkappi Design System (neutros quentes, tema claro/escuro, Inter)
- Lucide para ícones
- Vitest para testes unitários da criptografia

## Requisitos

- Node.js 20+
- npm 10+

## Instalação

```bash
npm install
```

## Execução local

```bash
npm run dev
```

## Testes unitários

```bash
npm run test
```

## Build de produção

```bash
npm run build
```

Para pré-visualizar o build gerado localmente:

```bash
npm run preview
```

## Deploy

Padrão Bkappi: Netlify como principal (domínio `oracle-password.bkappi.com` via Cloudflare DNS) e Vercel como backup, ambos com deploy automático a partir da branch `main`.
