<<<<<<< HEAD
This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.js`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
=======
# formpilot.ai
# 🛠️ AI-Powered Dynamic Form Generator

A full-stack, zero-budget schema deployment utility that converts natural language requirements into dynamically validated form interfaces.

## 🧱 Core System Stack
- **Framework:** Next.js (App Router) deployed serverless via Vercel
- **Database:** Supabase PostgreSQL with `jsonb` semi-structured storage
- **AI Engine:** Google Gemini API (`gemini-2.5-flash`) utilizing Strict JSON Schema Response Modes

## 🗂️ Architectural Concept
1. **Generation:** User inputs a prompt -> Next.js route parses requirements -> Gemini generates a rigid JSON layout schema array -> Schema is saved into the `forms` table.
2. **Consumption:** Client UI reads the structural `schema_json` blueprint array -> Iteratively renders native semantic input elements.
3. **Submission:** User transmits structural data payload -> The backend validation controller actively sanitizes and verifies incoming key-values against the stored schema properties prior to committing data into the database logs.

## 🛠️ Local Environment Workspace Configuration
Create a `.env.local` file containing the following placeholder configurations:
```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anonymous_public_key
GEMINI_API_KEY=your_gemini_api_studio_credential
>>>>>>> 7c70c5a7da4850d52ad34c5e2109d7e6adc78e87
