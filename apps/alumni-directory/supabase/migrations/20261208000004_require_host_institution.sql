-- A mobility must name its host institution. The column was NOT NULL, but a form that sent only
-- spaces was trimmed to '' and saved, leaving "studied at (nothing)" records in the directory.
-- The import already refuses such rows before sending (buildRecords: missing_host_institution).
alter table public.mobilities
  add constraint mobility_has_host_institution check (btrim(host_institution) <> '');
