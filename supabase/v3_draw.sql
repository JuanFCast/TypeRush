-- TypeRush GameV3 · sorteo diario del pozo (2026-12-10)
-- ----------------------------------------------------------------------------
-- Desde la ronda 20798 (abre el 10-dic-2026 a las 7 p. m. Colombia) el pozo ya
-- no es para el #1 por puntaje: se sortea entre las partidas PAGADAS
-- (`lib/draw.ts`). El contrato no cambió.
--
-- Este archivo es aditivo e idempotente: se puede ejecutar más de una vez.
-- Ejecútalo ENTERO en el SQL editor de Supabase ANTES de que cierre esa ronda
-- (11-dic, 7 p. m.). Si se olvida, el premio se paga igual, pero sin guardar la
-- lista de boletas que permite verificar el sorteo.

-- 1. Lo que hace falta para que cualquiera pueda rehacer el sorteo -----------
alter table public.v3_settlements
  add column if not exists draw_seed           text,
  add column if not exists draw_block          bigint,
  add column if not exists draw_tickets        integer,
  add column if not exists draw_winning_ticket integer,
  add column if not exists draw_entries        jsonb;

comment on column public.v3_settlements.draw_seed is
  'keccak256(hash del bloque ‖ modo). Solo rondas por sorteo.';
comment on column public.v3_settlements.draw_block is
  'Primer bloque de Celo con timestamp >= cierre + 12 min.';
comment on column public.v3_settlements.draw_entries is
  'Partidas pagadas con sus boletas, en orden de tx_hash, congeladas al liquidar.';

-- 2. El robot de pg_cron dispara después de congelar la lista ----------------
-- La lista de boletas se congela 12 minutos después del cierre (00:12 UTC =
-- 7:12 p. m. Colombia) y la semilla sale de un bloque posterior a ese instante.
-- Antes de eso el robot no puede sortear y solo respondería "esperando", así
-- que los dos disparos pasan de 00:00/00:04 a 00:13/00:17 UTC. El resto de
-- `gamev3_settle_pgcron.sql` (URL, secreto en Vault) no cambia.
do $$
declare
  j record;
begin
  for j in
    select jobid, jobname from cron.job
    where jobname in ('typerush-gamev3-settle-primary', 'typerush-gamev3-settle-retry')
  loop
    perform cron.alter_job(
      j.jobid,
      schedule := case j.jobname
        when 'typerush-gamev3-settle-primary' then '13 0 * * *'
        else '17 0 * * *'
      end
    );
    raise notice 'reprogramado %', j.jobname;
  end loop;
end
$$;

-- Comprobar: deben verse 13 0 * * * y 17 0 * * *
select jobname, schedule from cron.job where jobname like 'typerush-gamev3-settle%';
