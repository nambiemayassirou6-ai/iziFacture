# iziFacture

SaaS de facturation pour l'Afrique de l'Ouest et centrale (XOF / XAF).

## Stack
- Next.js 14 (App Router) + TypeScript strict
- Supabase (Auth, Postgres, RLS, Storage)
- Tailwind CSS

## Démarrage local
1. Copier `.env.example` vers `.env.local` et renseigner les variables Supabase.
2. Installer les dépendances : `npm install`
3. Lancer : `npm run dev`

> Ne jamais commiter `.env.local`.
