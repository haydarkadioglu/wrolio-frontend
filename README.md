# Wrolio Frontend

> Next.js 16 frontend for [Wrolio](https://github.com/your-org/wrolio) — the AI-powered job application assistant.

## Stack

- **Next.js 16** · TypeScript · App Router
- **Vanilla CSS** — Custom dark theme with glassmorphism
- **Axios** — Backend API client
- **Lucide React** — Icons
- **i18n** — Built-in TR 🇹🇷 / EN 🇬🇧 toggle (localStorage)

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build && npm start
```

Runs on **http://localhost:3000**

## Configuration

The frontend connects to the backend API. Set the API base URL:

```bash
# .env.local
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Default is `http://localhost:8000` — change this for staging/production.

## Pages

| Route | Description |
|---|---|
| `/` | Dashboard — stats, top matched jobs, active CV |
| `/jobs` | Search & apply — multi-source search, AI scores, cover letters |
| `/applications` | Track all applications with status updates |
| `/cv` | Upload CV (PDF/DOCX/TXT), view Gemini analysis |
| `/settings` | Configure Gemini API key, model, job preferences |

## Project Structure

```
src/
├── app/
│   ├── layout.tsx           # Root layout + LangProvider
│   ├── page.tsx             # Dashboard
│   ├── globals.css          # Design system (dark theme, tokens)
│   ├── jobs/page.tsx
│   ├── applications/page.tsx
│   ├── cv/page.tsx
│   └── settings/page.tsx
├── components/
│   └── Sidebar.tsx          # Navigation + TR/EN language toggle
└── lib/
    ├── api.ts               # Axios API client
    ├── LangContext.tsx      # i18n React context
    └── translations.ts      # TR/EN string dictionaries
```

## Language Support

Click the **🇹🇷 TR / 🇬🇧 EN** toggle in the sidebar bottom. Preference is saved to localStorage.

## Deployment

### Vercel (Recommended)

```bash
npm install -g vercel
vercel
```

Set `NEXT_PUBLIC_API_URL` to your backend URL in Vercel environment variables.

### Docker

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY . .
RUN npm install && npm run build
CMD ["npm", "start"]
```

## License

MIT © Wrolio
