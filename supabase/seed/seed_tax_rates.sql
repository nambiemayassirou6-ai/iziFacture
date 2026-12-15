-- seed_tax_rates.sql
-- Référence indicative (à confirmer). Taux en points de base (1800 = 18.00%, 1925 = 19.25%).
insert into public.tax_rates (country_code, country_name, tax_label, rate_bp, effective_from, source_note, is_active)
values
  ('SN','Sénégal','TVA',1800,'2000-01-01','TVA standard (à confirmer)', true),
  ('CI','Côte d''Ivoire','TVA',1800,'2000-01-01','TVA standard (à confirmer)', true),
  ('BJ','Bénin','TVA',1800,'2000-01-01','TVA standard (à confirmer)', true),
  ('BF','Burkina Faso','TVA',1800,'2000-01-01','TVA standard (à confirmer)', true),
  ('ML','Mali','TVA',1800,'2000-01-01','TVA standard (à confirmer)', true),
  ('TG','Togo','TVA',1800,'2000-01-01','TVA standard (à confirmer)', true),
  ('NE','Niger','TVA',1900,'2000-01-01','TVA standard (à confirmer)', true),
  ('CM','Cameroun','TVA',1925,'2000-01-01','TVA standard (à confirmer)', true)
on conflict (country_code, effective_from, rate_bp) do nothing;
