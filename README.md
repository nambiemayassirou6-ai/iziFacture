# iziFacture

SaaS de facturation pour l'Afrique de l'Ouest et centrale (XOF / XAF).
Next.js 14 (App Router) + TypeScript strict + Supabase + Tailwind CSS.

Toutes les données métier (entreprises, clients, factures, paiements) vivent dans Supabase.
Aucune donnée n'est stockée côté navigateur : le serveur Next.js lit et écrit via des RPC
`SECURITY DEFINER` qui dérivent l'organisation et l'auteur depuis `auth.uid()`.

---

## 1. Prérequis

- Node.js 20+
- Un projet Supabase (Postgres 15+)
- (optionnel) Supabase CLI pour appliquer les migrations

## 2. Variables d'environnement

Copier `.env.example` vers `.env.local` puis renseigner :

| Variable | Obligatoire | Rôle |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | oui | URL du projet Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | oui | Clé publishable / anon (côté navigateur + SSR) |
| `SUPABASE_SERVICE_ROLE_KEY` | non | Réservée aux tâches serveur de confiance, jamais exposée au client |
| `APP_URL` | non | URL publique de l'app (liens email) |

Les clés `NEXT_PUBLIC_*` sont publiques par nature : la sécurité repose sur la RLS et les
grants, jamais sur le secret de la clé.

## 3. Base de données

Appliquer les migrations **dans l'ordre** :

```
supabase/migrations/00001_init_schema.sql
00002_rls_policies.sql
00003_functions_triggers.sql
00004_storage_policies.sql
00005_fullstack_rpc.sql
00006_security_hardening.sql
00007_fix_policy_qualifiers.sql
00008_least_privilege_grants.sql
```

Avec la CLI :

```bash
supabase link --project-ref <project-ref>
supabase db push
```

### Modèle de sécurité

- Un utilisateur = une entreprise (`organizations`) au MVP, création via `create_organization`.
- RLS activée sur toutes les tables métier ; lecture limitée aux membres de l'organisation.
- `authenticated` n'a que des droits **SELECT** sur `organizations`, `memberships`, `clients`,
  `invoices`, `invoice_items`, `payments`, `tax_rates`. Toute écriture passe par RPC.
- RPC d'écriture : `create_organization`, `save_client`, `archive_client`,
  `save_invoice`, `send_invoice`, `record_payment`, `delete_draft_invoice`.
- Le client ne fournit jamais `org_id`, `created_by`, le numéro de facture, les totaux ni le
  taux de TVA : ils sont calculés côté serveur depuis la configuration de l'entreprise.
- Le taux de TVA est figé (snapshot) sur la facture à l'envoi.
- Factures : suppression physique uniquement en brouillon ; une facture émise est verrouillée
  (correction par avoir, étape suivante).
- Clients : jamais supprimés, archivés (`is_archived`) ; archivage refusé si des factures existent.

### Auth

- Email + mot de passe via Supabase Auth (`/signup`, `/login`, `/reset-password`).
- La confirmation d'email est activée par défaut : configurez un SMTP fiable avant la production,
  sinon les inscriptions sont limitées par le débit d'emails Supabase.
- `src/middleware.ts` rafraîchit la session et protège `/dashboard`, `/factures`, `/clients`,
  `/parametres`, `/compte`, `/onboarding`.

## 4. Lancer le projet

```bash
npm install
npm run dev
```

Première connexion : la route `/onboarding` crée l'entreprise, puis redirige vers le tableau de bord.

### Scripts

```bash
npm run dev        # serveur de développement
npm run build      # build de production
npm run start      # serveur de production
npm run lint       # ESLint (Next)
npm run typecheck  # tsc --noEmit
```

## 5. Structure

```
src/
  app/            routes App Router (auth, onboarding, dashboard, factures, clients, parametres)
  components/     UI (formulaires, listes, layout, dashboard)
  lib/            formatage, calculs monétaires entiers, clients Supabase
  server/         accès serveur : session, requêtes RLS, server actions
  types/          types de domaine (InvoiceInput, ClientInput, OrganizationInput…)
supabase/
  migrations/     schéma, RLS, fonctions, RPC
docs/
  ETAPE_1_PLAN.md architecture, modèle de données, menaces
```

## 6. Déploiement (Vercel)

1. Importer le dépôt dans Vercel.
2. Renseigner les variables d'environnement ci-dessus (Production et Preview).
3. Ajouter l'URL Vercel dans Supabase → Authentication → URL Configuration
   (Site URL + Redirect URLs `/auth/callback`).
4. Déployer. La cible Node.js par défaut convient (middleware + server actions).

## 7. Notes

- Les montants sont des entiers (pas de flottants). Arrondi TVA : demi-entier supérieur
  (`floor((subtotal * rate_bp + 5000) / 10000)`).
- Les statuts stockés sont `draft`, `sent`, `paid` ; « en retard » est dérivé côté UI.
- `.env.local` est ignoré par git : ne jamais commiter de clés.
