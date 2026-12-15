-- 00008_least_privilege_grants.sql
-- iziFacture - Moindre privilège sur le schéma public.
--
-- PRINCIPE : les tables métier sont en LECTURE SEULE pour les utilisateurs
-- authentifiés. Toutes les écritures passent obligatoirement par les RPC
-- SECURITY DEFINER de 00005 (validation + calculs côté serveur).
--
-- Cela ferme la faille où un client pouvait écrire directement dans
-- `invoices` via PostgREST en contournant les totaux/numérotation calculés.
-- La RLS reste active en défense en profondeur pour les lectures.

-- Retire tout droit existant (y compris les grants par défaut éventuels).
revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;

-- Lecture seule, uniquement pour les rôles connectés, filtrée par RLS.
grant select on table
  public.organizations,
  public.memberships,
  public.clients,
  public.invoices,
  public.invoice_items,
  public.payments,
  public.tax_rates
to authenticated;

-- Aucun accès direct pour anon (auth uniquement via /auth/v1).
-- audit_logs, invoice_counters et invoice_share_links restent inaccessibles
-- directement : uniquement via les RPC / le rôle service.

-- Le rôle service conserve les droits complets (usage serveur strict).
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;

-- `recalc_invoice_totals` n'est utilisé qu'en interne par `send_invoice`.
-- On retire son accès direct pour éviter tout recalcul manuel côté client.
revoke all on function public.recalc_invoice_totals(uuid) from public, anon, authenticated;
