-- ============================================================
--  الكيمياء التفاعلية — نظام إحصائيات الزوار (Supabase / PostgreSQL)
--  الصق هذا الملف كاملاً في: Supabase ← SQL Editor ← New query ← Run
--  آمن لإعادة التشغيل أكثر من مرة.
--  لا يُخزَّن أي بيانات شخصية: فقط معرّف عشوائي مجهول (UUID) يولّده المتصفح.
-- ============================================================

-- مخطط خاص غير مكشوف عبر API: الجداول لا يمكن قراءتها أو تعديلها من المتصفح مباشرة
create schema if not exists chemstats;
revoke all on schema chemstats from public, anon, authenticated;

-- كل زائر (معرّف مجهول) يُسجَّل مرة واحدة فقط ← إجمالي الزوار
create table if not exists chemstats.visitors (
  visitor_id uuid primary key,
  first_seen timestamptz not null default now()
);
create index if not exists visitors_first_seen_idx on chemstats.visitors (first_seen);

-- زوار كل يوم (مرة واحدة لكل زائر في اليوم) ← زوار اليوم
create table if not exists chemstats.daily_visitors (
  day date not null,
  visitor_id uuid not null,
  primary key (day, visitor_id)
);
create table if not exists chemstats.daily_stats (
  day date primary key,
  visitors integer not null default 0
);

-- عدّاد الإجمالي الجاهز (لتجنّب count(*) في كل طلب)
create table if not exists chemstats.totals (
  id smallint primary key default 1 check (id = 1),
  visitors bigint not null default 0
);
insert into chemstats.totals (id, visitors) values (1, 0) on conflict do nothing;

-- زيارات الأقسام (مرحلة/مادة/فصل) ← لمعرفة الفصول الأكثر زيارة مستقبلاً
create table if not exists chemstats.section_visits (
  day date not null,
  visitor_id uuid not null,
  section text not null,
  primary key (day, visitor_id, section)
);
create table if not exists chemstats.section_daily (
  day date not null,
  section text not null,
  visitors integer not null default 0,
  primary key (day, section)
);

-- تفعيل RLS بلا أي سياسة = لا وصول مباشر للجداول لأي دور عام
alter table chemstats.visitors        enable row level security;
alter table chemstats.daily_visitors  enable row level security;
alter table chemstats.daily_stats     enable row level security;
alter table chemstats.totals          enable row level security;
alter table chemstats.section_visits  enable row level security;
alter table chemstats.section_daily   enable row level security;

-- ------------------------------------------------------------
--  تسجيل زيارة. يُستدعى من المتصفح بالمفتاح العام (anon) فقط.
--  حمايات: التحقق من الصيغة، سقف زوار جدد في الدقيقة، سقف أقسام لكل زائر يومياً،
--  سقف عدد الأقسام المختلفة يومياً. تحديث الصفحة لا يزيد العدد (المفاتيح الأساسية).
-- ------------------------------------------------------------
create or replace function public.record_visit(p_visitor uuid, p_section text default 'home')
returns boolean
language plpgsql
security definer
set search_path = public, chemstats
as $$
declare
  v_day  date := (now() at time zone 'Asia/Baghdad')::date;
  v_sec  text := coalesce(nullif(btrim(p_section), ''), 'home');
  v_rows integer;
  v_known boolean;
begin
  if p_visitor is null then return false; end if;
  if v_sec !~ '^[a-z0-9_-]{1,24}(/[a-z0-9_-]{1,24}){0,2}$' then return false; end if;

  select exists(select 1 from chemstats.visitors where visitor_id = p_visitor) into v_known;

  -- سقف الزوار الجدد: 30 في الدقيقة (يمنع الإغراق بمعرّفات مختلقة)
  if not v_known and (select count(*) from chemstats.visitors where first_seen > now() - interval '1 minute') >= 30 then
    return false;
  end if;

  insert into chemstats.visitors (visitor_id) values (p_visitor) on conflict do nothing;
  get diagnostics v_rows = row_count;
  if v_rows > 0 then
    update chemstats.totals set visitors = visitors + 1 where id = 1;
  end if;

  insert into chemstats.daily_visitors (day, visitor_id) values (v_day, p_visitor) on conflict do nothing;
  get diagnostics v_rows = row_count;
  if v_rows > 0 then
    insert into chemstats.daily_stats (day, visitors) values (v_day, 1)
    on conflict (day) do update set visitors = chemstats.daily_stats.visitors + 1;
  end if;

  -- القسم: سقف 30 قسماً للزائر في اليوم، و300 قسم مختلف في اليوم عموماً
  if (select count(*) from chemstats.section_visits where day = v_day and visitor_id = p_visitor) < 30
     and (exists(select 1 from chemstats.section_daily where day = v_day and section = v_sec)
          or (select count(*) from chemstats.section_daily where day = v_day) < 300) then
    insert into chemstats.section_visits (day, visitor_id, section) values (v_day, p_visitor, v_sec) on conflict do nothing;
    get diagnostics v_rows = row_count;
    if v_rows > 0 then
      insert into chemstats.section_daily (day, section, visitors) values (v_day, v_sec, 1)
      on conflict (day, section) do update set visitors = chemstats.section_daily.visitors + 1;
    end if;
  end if;

  return true;
end;
$$;

-- ------------------------------------------------------------
--  قراءة الأعداد (عامة): إجمالي الزوار وزوار اليوم
-- ------------------------------------------------------------
create or replace function public.get_stats()
returns json
language sql
stable
security definer
set search_path = public, chemstats
as $$
  select json_build_object(
    'total', coalesce((select visitors from chemstats.totals where id = 1), 0),
    'today', coalesce((select visitors from chemstats.daily_stats where day = (now() at time zone 'Asia/Baghdad')::date), 0)
  );
$$;

-- ------------------------------------------------------------
--  الأقسام الأكثر زيارة (للمشرف فقط — لا تُمنح للمتصفح).
--  الاستعمال من SQL Editor:  select public.get_top_sections(30, 10);
-- ------------------------------------------------------------
create or replace function public.get_top_sections(p_days integer default 30, p_limit integer default 10)
returns json
language sql
stable
security definer
set search_path = public, chemstats
as $$
  select coalesce(json_agg(t), '[]'::json) from (
    select section, sum(visitors)::int as visits
    from chemstats.section_daily
    where day >= (now() at time zone 'Asia/Baghdad')::date - greatest(p_days, 1) + 1
    group by section order by visits desc limit greatest(p_limit, 1)
  ) t;
$$;

-- الصلاحيات: المتصفح (anon) يستدعي دالتين فقط
revoke all on function public.record_visit(uuid, text)               from public, anon, authenticated;
revoke all on function public.get_stats()                            from public, anon, authenticated;
revoke all on function public.get_top_sections(integer, integer)     from public, anon, authenticated;
grant execute on function public.record_visit(uuid, text) to anon, authenticated;
grant execute on function public.get_stats()              to anon, authenticated;
