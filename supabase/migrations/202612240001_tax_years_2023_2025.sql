alter table public.tax_intakes drop constraint if exists tax_intakes_tax_year_check;
alter table public.tax_intakes alter column tax_year drop default;
alter table public.tax_intakes add constraint tax_intakes_tax_year_check check (tax_year between 2023 and 2026);
