-- ═══════════════════════════════════════════════════════════════
-- VETRES: สิทธิ์ทั้งหมดตรวจที่ฐานข้อมูล
--   ลูกค้า   = ถือรหัสบิล (token) ของโต๊ะตัวเอง เรียกได้เฉพาะฟังก์ชันที่เปิดให้
--   พนักงาน = ใส่ PIN แล้วได้บัตรผ่าน แนบมาใน header x-vetres-token
-- ═══════════════════════════════════════════════════════════════
create schema if not exists app;
revoke all on schema app from public, anon, authenticated;

create table if not exists app.staff_sessions (token_hash bytea primary key, role text not null, ip text, created_at timestamptz not null default now(), last_seen timestamptz not null default now(), expires_at timestamptz not null);
create table if not exists app.config (key text primary key, value text not null);
create table if not exists app.login_fails (role text not null, ip text not null, at timestamptz not null default now());
create index if not exists login_fails_at on app.login_fails (role, at);
create table if not exists app.login_locks (ip text, role text, fails int not null default 0, locked_until timestamptz, last_at timestamptz not null default now(), primary key (ip, role));
create table if not exists app.known_ips (ip text primary key, last_ok timestamptz not null default now());
create table if not exists app.qr_fails (ip text not null, at timestamptz not null default now());
create index if not exists qr_fails_ip on app.qr_fails (ip, at);
insert into app.config (key, value)
  select k, encode(extensions.gen_random_bytes(16), 'hex') from unnest(array['staff_topic','link_server','link_staff','link_takehome']) k on conflict do nothing;

-- PIN เก็บแบบ bcrypt (เดิมเป็น sha256 ของเลข 4 หลัก ซึ่งย้อนกลับได้ในเสี้ยววินาที)
update public.staff_access set pin_hash = extensions.crypt(pin_hash, extensions.gen_salt('bf', 8)) where pin_hash ~ '^[0-9a-f]{64}$';

create or replace function app.header(p text) returns text language sql stable set search_path = '' as
$$ select nullif(nullif(current_setting('request.headers', true), '')::jsonb ->> p, '') $$;
create or replace function app.client_ip() returns text language sql stable set search_path = '' as
$$ select coalesce(app.header('cf-connecting-ip'), btrim(split_part(app.header('x-forwarded-for'), ',', 1)), 'unknown') $$;

-- บทบาทของคนที่เรียกมา (null = ลูกค้า/คนนอก)
create or replace function public.vt_role() returns text language sql stable security definer set search_path = '' as
$$ select s.role from app.staff_sessions s where s.token_hash = extensions.digest(app.header('x-vetres-token'), 'sha256') and s.expires_at > now() $$;
create or replace function app.need(variadic p_roles text[]) returns void language plpgsql stable set search_path = '' as
$$ begin if not coalesce(public.vt_role() = any(p_roles), false) then raise exception 'ไม่มีสิทธิ์ทำรายการนี้' using errcode = '42501'; end if; end $$;
create or replace function app.link_ok(p_kind text, p_key text) returns boolean language sql stable set search_path = '' as
$$ select coalesce((select c.value = p_key from app.config c where c.key = 'link_' || p_kind), false) $$;

-- ── เข้าระบบ ──
create or replace function public.staff_login(p_role text, p_hash text) returns json language plpgsql security definer set search_path = '' as $$
declare v_ip text := app.client_ip(); k app.login_locks%rowtype; v_hash text; v_token text; v_wait int; v_n int;
begin
  if p_role is null or p_hash is null or p_hash !~ '^[0-9a-f]{64}$' then return json_build_object('success', false, 'attempts_left', 0); end if;
  insert into app.login_locks (ip, role) values (v_ip, p_role) on conflict do nothing;
  select * into k from app.login_locks where ip = v_ip and role = p_role for update;
  if k.locked_until > now() then
    return json_build_object('success', false, 'is_locked', true, 'attempts_left', 0, 'lockout_seconds', ceil(extract(epoch from k.locked_until - now())));
  end if;
  if k.last_at < now() - interval '12 hours' then k.fails := 0; end if;
  -- กันสลับ IP มาไล่เดา: เครือข่ายที่ไม่เคยเข้าสำเร็จ รวมกันผิดได้จำกัดต่อชั่วโมงและต่อวัน
  if not exists (select 1 from app.known_ips i where i.ip = v_ip and i.last_ok > now() - interval '60 days') then
    select greatest((count(*) filter (where f.at > now() - interval '1 hour') >= 20)::int, (count(*) >= 60)::int) into v_n
      from app.login_fails f where f.role = p_role and f.at > now() - interval '1 day';
    if v_n = 1 then return json_build_object('success', false, 'is_locked', true, 'attempts_left', 0, 'lockout_seconds', 1800); end if;
  end if;
  select a.pin_hash into v_hash from public.staff_access a where a.role_name = p_role;
  if v_hash is not null and extensions.crypt(p_hash, v_hash) = v_hash then
    delete from app.login_locks where ip = v_ip and role = p_role;
    insert into app.known_ips (ip) values (v_ip) on conflict (ip) do update set last_ok = now();
    delete from app.staff_sessions where expires_at < now();
    delete from app.login_fails where at < now() - interval '2 days';
    v_token := encode(extensions.gen_random_bytes(32), 'hex');
    insert into app.staff_sessions (token_hash, role, ip, expires_at) values (extensions.digest(v_token, 'sha256'), p_role, v_ip, now() + interval '24 hours');
    return json_build_object('success', true, 'token', v_token);
  end if;
  k.fails := k.fails + 1;
  v_wait := case when k.fails < 5 then 0 when k.fails = 5 then 30 when k.fails = 6 then 60 when k.fails = 7 then 300 when k.fails = 8 then 600 when k.fails = 9 then 900 else 1800 end;
  update app.login_locks set fails = k.fails, last_at = now(), locked_until = case when v_wait > 0 then now() + make_interval(secs => v_wait) end where ip = v_ip and role = p_role;
  insert into app.login_fails (role, ip) values (p_role, v_ip);
  if v_wait > 0 then return json_build_object('success', false, 'is_locked', true, 'attempts_left', 0, 'lockout_seconds', v_wait); end if;
  return json_build_object('success', false, 'is_locked', false, 'attempts_left', 5 - k.fails);
end $$;

-- หน้าจอพนักงานเรียกทุกนาที: ต่ออายุบัตร และรับช่องสัญญาณสด/ลิงก์ล่าสุด (null = ต้องใส่ PIN ใหม่)
create or replace function public.staff_me() returns json language plpgsql security definer set search_path = '' as $$
declare v_role text;
begin
  update app.staff_sessions s set last_seen = now(), expires_at = least(now() + interval '24 hours', s.created_at + interval '30 days')
   where s.token_hash = extensions.digest(app.header('x-vetres-token'), 'sha256') and s.expires_at > now() returning s.role into v_role;
  if v_role is null then return null; end if;
  return json_build_object('role', v_role, 'topic', (select 'staff:' || value from app.config where key = 'staff_topic'),
    'links', (select json_object_agg(substr(key, 6), value) from app.config where key like 'link\_%'));
end $$;
create or replace function public.staff_logout() returns void language sql security definer set search_path = '' as
$$ delete from app.staff_sessions where token_hash = extensions.digest(app.header('x-vetres-token'), 'sha256') $$;

create or replace function app.kick(p_role text) returns void language plpgsql set search_path = '' as $$ begin -- เตะเครื่องอื่นออก (ยกเว้นเครื่องที่สั่ง) และเปลี่ยนช่องสัญญาณสด
  delete from app.staff_sessions where (p_role is null or role = p_role) and token_hash <> extensions.digest(app.header('x-vetres-token'), 'sha256');
  update app.config set value = encode(extensions.gen_random_bytes(16), 'hex') where key = 'staff_topic';
end $$;
create or replace function public.admin_set_pin(p_admin_hash text, p_role text, p_hash text) returns boolean language plpgsql security definer set search_path = '' as $$
begin
  perform app.need('admin');
  if p_role not in ('admin','staff','kds','dashboard') or p_hash !~ '^[0-9a-f]{64}$' then raise exception 'ข้อมูลไม่ถูกต้อง'; end if;
  if not exists (select 1 from public.staff_access a where a.role_name = 'admin' and extensions.crypt(p_admin_hash, a.pin_hash) = a.pin_hash) then
    delete from app.staff_sessions where token_hash = extensions.digest(app.header('x-vetres-token'), 'sha256') and
      (select count(*) from app.login_fails f where f.role = 'set_pin' and f.at > now() - interval '1 hour') >= 5;
    insert into app.login_fails (role, ip) values ('set_pin', app.client_ip());
    return false;
  end if;
  update public.staff_access set pin_hash = extensions.crypt(p_hash, extensions.gen_salt('bf', 8)), updated_at = now() where role_name = p_role;
  perform app.kick(p_role);
  return true;
end $$;
create or replace function public.admin_kick_all() returns void language plpgsql security definer set search_path = '' as $$ begin perform app.need('admin'); perform app.kick(null); end $$;
create or replace function public.admin_new_link(p_kind text) returns text language plpgsql security definer set search_path = '' as $$
declare v text := encode(extensions.gen_random_bytes(16), 'hex');
begin perform app.need('admin'); update app.config set value = v where key = 'link_' || p_kind; if not found then raise exception 'ไม่มีลิงก์นี้'; end if; return v; end $$;

-- ── ลูกค้า: ทุกอย่างผ่านฟังก์ชัน ไม่แตะตารางตรง ──
create or replace function app.session_json(p_id uuid) returns json language sql stable set search_path = '' as
$$ select json_build_object('id', s.id, 'token', s.token, 'table_id', s.table_id, 'discount', s.discount, 'is_active', s.is_active, 'session_type', s.session_type) from public.sessions s where s.id = p_id $$;
create or replace function app.active_session(p_table text) returns uuid language sql stable set search_path = '' as
$$ select s.id from public.sessions s where s.table_id = p_table and s.is_active and s.session_type = 'dine_in' order by s.opened_at desc limit 1 $$;
create or replace function public.table_enter(p_table text, p_qr text) returns json language plpgsql security definer set search_path = '' as $$
declare v_ip text := app.client_ip(); v_id uuid;
begin
  if (select count(*) from app.qr_fails f where f.ip = v_ip and f.at > now() - interval '10 minutes') >= 15 then return json_build_object('status', 'limited'); end if;
  if not exists (select 1 from public.tables t where t.id = p_table and t.qr_id = p_qr and t.is_active and t.id not in ('TH','STAFF')) then
    insert into app.qr_fails (ip) values (v_ip); delete from app.qr_fails where at < now() - interval '1 day';
    return json_build_object('status', 'bad_qr');
  end if;
  v_id := app.active_session(p_table);
  if v_id is null then return json_build_object('status', 'waiting'); end if;
  return json_build_object('status', 'open', 'session', app.session_json(v_id));
end $$;
create or replace function public.session_get(p_token text) returns json language sql stable security definer set search_path = '' as
$$ select app.session_json(s.id) from public.sessions s where s.token = p_token and s.session_type = 'dine_in' $$;
create or replace function public.session_orders(p_token text) returns json language sql stable security definer set search_path = '' as $$
  select coalesce(json_agg(json_build_object('id', o.id, 'created_at', o.created_at, 'status', o.status, 'order_items', (
    select coalesce(json_agg(json_build_object('id', i.id, 'menu_id', i.menu_id, 'item_name_th', i.item_name_th, 'kds_station', i.kds_station, 'quantity', i.quantity, 'total_price', i.total_price,
      'option', i.option, 'selected_options', i.selected_options, 'note', i.note, 'status', i.status, 'is_takehome', i.is_takehome) order by i.created_at, i.id), '[]') from public.order_items i where i.order_id = o.id)) order by o.created_at desc), '[]')
  from public.orders o join public.sessions s on s.id = o.session_id where s.token = p_token and s.session_type = 'dine_in' $$;
create or replace function public.order_landed(p_key text) returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.orders o where o.order_key = p_key) $$;

-- ── ลิงก์ของพนักงาน (บริกร / สั่งกินเอง / กลับบ้าน) ต้องมีกุญแจที่ถูก ──
create or replace function public.link_check(p_kind text, p_key text) returns boolean language sql stable security definer set search_path = '' as $$ select app.link_ok(p_kind, p_key) $$;
create or replace function app.open_table_core(p_table_id text, p_pax integer, p_discount integer) returns uuid language plpgsql set search_path = '' as $$
declare v_id uuid;
begin
  perform 1 from public.tables t where t.id = p_table_id and t.is_active and t.id not in ('TH','STAFF') for update; -- ให้ทีละเครื่อง
  if not found then raise exception 'ไม่พบโต๊ะ %', p_table_id; end if;
  if p_discount not in (0, 5, 10) or p_pax not between 1 and 99 then raise exception 'จำนวนคนหรือส่วนลดไม่ถูกต้อง'; end if;
  v_id := app.active_session(p_table_id);
  if v_id is null then
    insert into public.sessions (table_id, token, pax, discount, session_type) values (p_table_id, public.generate_session_token(p_table_id, p_pax, p_discount), p_pax, p_discount, 'dine_in') returning id into v_id;
  end if;
  update public.tables set status = 'occupied', current_session_id = v_id where id = p_table_id;
  return v_id;
end $$;
create or replace function public.waiter_table(p_key text, p_table text, p_open boolean default false) returns json language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  if not app.link_ok('server', p_key) then return json_build_object('status', 'bad_link'); end if;
  if not exists (select 1 from public.tables t where t.id = p_table and t.is_active and t.id not in ('TH','STAFF')) then return json_build_object('status', 'no_table'); end if;
  v_id := app.active_session(p_table);
  if v_id is null and p_open then v_id := app.open_table_core(p_table, 1, 0); end if;
  return json_build_object('status', 'ok', 'session', case when v_id is not null then app.session_json(v_id) end);
end $$;

-- ── งานของแคชเชียร์ ──
create or replace function public.generate_session_token(p_table_id text, p_pax integer, p_discount integer) returns text language sql volatile set search_path = '' as
$$ select p_table_id || '-' || encode(extensions.gen_random_bytes(16), 'hex') $$; -- เดิมสุ่มแค่ 4 ตัว เดาได้
create or replace function public.open_table(p_table_id text, p_pax integer, p_discount integer default 0) returns table(session_id uuid, token text) language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin perform app.need('staff','admin'); v_id := app.open_table_core(p_table_id, p_pax, p_discount); return query select s.id, s.token from public.sessions s where s.id = v_id; end $$;
create or replace function public.close_bill(p_session_id uuid) returns boolean language plpgsql security definer set search_path = '' as $$
declare v_table text;
begin
  perform app.need('staff','admin');
  update public.sessions set is_active = false, closed_at = now() where id = p_session_id and is_active returning table_id into v_table;
  if v_table is null then return exists (select 1 from public.sessions where id = p_session_id); end if; -- ปิดไปแล้วถือว่าสำเร็จ
  update public.tables set status = 'available', current_session_id = null where id = v_table and id not in ('TH','STAFF') and (current_session_id = p_session_id or current_session_id is null);
  return true;
end $$;
create or replace function public.move_table(p_session_id uuid, p_from_table text, p_to_table text) returns table(success boolean, message text) language plpgsql security definer set search_path = '' as $$
declare v_status text;
begin
  perform app.need('staff','admin');
  perform 1 from public.tables where id in (p_from_table, p_to_table) order by id for update;
  select t.status into v_status from public.tables t where t.id = p_to_table and t.is_active and t.id not in ('TH','STAFF');
  if v_status is null then return query select false, 'โต๊ะปลายทางไม่มีในระบบ'; return; end if;
  if v_status <> 'available' then return query select false, 'โต๊ะปลายทางไม่ว่าง'; return; end if;
  if not exists (select 1 from public.sessions s where s.id = p_session_id and s.is_active and s.table_id = p_from_table) then return query select false, 'บิลนี้ปิดหรือย้ายไปแล้ว'; return; end if;
  update public.tables set status = 'available', current_session_id = null where id = p_from_table;
  update public.sessions set table_id = p_to_table where id = p_session_id;
  update public.tables set status = 'occupied', current_session_id = p_session_id where id = p_to_table;
  update public.orders set table_id = p_to_table where session_id = p_session_id;
  return query select true, 'ย้ายสำเร็จ';
end $$;
create or replace function public.reopen_table(p_session_id uuid) returns boolean language plpgsql security definer set search_path = '' as $$
declare v_table text;
begin
  perform app.need('staff','admin');
  select s.table_id into v_table from public.sessions s where s.id = p_session_id and s.session_type = 'dine_in';
  perform 1 from public.tables t where t.id = v_table and t.is_active and t.status = 'available' for update;
  if not found or app.active_session(v_table) is not null then return false; end if;
  update public.sessions set is_active = true, closed_at = null where id = p_session_id;
  update public.tables set status = 'occupied', current_session_id = p_session_id where id = v_table;
  return true;
end $$;

-- ── สั่งอาหาร ──
drop function if exists public.place_order(text,text,jsonb,uuid,text,text,text,text,integer,text,text,text,numeric);
CREATE OR REPLACE FUNCTION public.place_order(p_order_key text, p_order_type text, p_items jsonb, p_session_id uuid DEFAULT NULL::uuid, p_token text DEFAULT NULL::text, p_staff_name text DEFAULT NULL::text, p_staff_station text DEFAULT NULL::text, p_th_code text DEFAULT NULL::text, p_discount_pct integer DEFAULT 0, p_payment_method text DEFAULT NULL::text, p_customer_name text DEFAULT NULL::text, p_customer_phone text DEFAULT NULL::text, p_expected_total numeric DEFAULT NULL::numeric, p_link_key text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  c_starter constant text := 'หมูกระทะเจงกิสข่าน';
  v_order_id uuid; v_session_id uuid; v_token text; v_table text; v_active boolean;
  v_note text; v_qty int; v_total numeric := 0; v_has_starter boolean := false;
  v_bad jsonb := '[]'::jsonb; v_lines jsonb := '[]'::jsonb;
  it record; m menus%rowtype; g record; o record;
  v_why text; v_name text; v_line_qty int; v_unit numeric; v_opt text[]; v_th boolean; v_picked int; v_known int; v_sent int; v_fee numeric := 0; v_want int;
begin
  if coalesce(length(p_order_key),0) < 12 or jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) = 0
     or p_order_type is null or p_order_type not in ('dine_in','takehome','staff') then
    return jsonb_build_object('ok',false,'reason','bad_request');
  end if;

  -- สั่งแบบพนักงาน/กลับบ้านต้องมาจากลิงก์ที่มีกุญแจถูก หรือเครื่องที่ใส่ PIN แล้ว
  if p_order_type <> 'dine_in' and not app.link_ok(p_order_type, p_link_key) and not coalesce(public.vt_role() in ('staff','admin'), false) then
    return jsonb_build_object('ok',false,'reason','bad_link');
  end if;
  if p_order_type = 'dine_in' and not app.link_ok('server', p_link_key) then p_staff_name := null; end if; -- ลูกค้าแอบอ้างชื่อบริกรไม่ได้

  -- ส่งซ้ำด้วยรหัสเดิม (เน็ตสะดุด) = ได้ออเดอร์เดิม ไม่เบิ้ล
  select id into v_order_id from orders where order_key = p_order_key;
  if v_order_id is not null then
    return jsonb_build_object('ok',true,'order_id',v_order_id,'duplicate',true);
  end if;

  if exists (select 1 from jsonb_array_elements(p_items) e where coalesce(e->>'qty','') !~ '^[0-9]{1,2}$' or coalesce(e->>'menu_id','') !~ '^[0-9a-fA-F-]{36}$') then
    return jsonb_build_object('ok',false,'reason','bad_request');
  end if;
  select sum((e->>'qty')::int), bool_and((e->>'qty')::int > 0) into v_qty, v_th from jsonb_array_elements(p_items) e;
  if not v_th then return jsonb_build_object('ok',false,'reason','bad_request'); end if;
  if v_qty > 20 then return jsonb_build_object('ok',false,'reason','too_many'); end if;

  if p_order_type = 'dine_in' then
    select id, token, table_id, is_active into v_session_id, v_token, v_table, v_active
      from sessions where id = p_session_id and token = p_token and session_type = 'dine_in' for share;
    if v_session_id is null or v_active is not true then
      return jsonb_build_object('ok',false,'reason','session_closed');
    end if;
    select exists (select 1 from orders od join order_items oi on oi.order_id = od.id
      where od.session_id = v_session_id and oi.item_name_th = c_starter and oi.status <> 'cancel') into v_has_starter;
  elsif p_order_type = 'takehome' then
    if p_payment_method is null or p_payment_method not in ('cash','transfer') then
      return jsonb_build_object('ok',false,'reason','bad_request');
    end if;
    if p_discount_pct not in (0,5,10) then return jsonb_build_object('ok',false,'reason','bad_request'); end if;
    v_table := 'TH';
    v_note := case when p_discount_pct > 0 then 'TH_DISC|' || p_discount_pct end;
  else
    v_table := 'STAFF';
    v_note := 'STAFF|' || replace(coalesce(p_staff_name,''),'|',' ') || '|' || replace(coalesce(p_staff_station,''),'|',' ');
  end if;

  if not v_has_starter then
    select exists (select 1 from jsonb_array_elements(p_items) e join menus mm on mm.id = (e->>'menu_id')::uuid where mm.item_th = c_starter) into v_has_starter;
  end if;

  -- ล็อกเมนูที่นับจำนวน เรียงลำดับเดียวกันเสมอ กันสองโต๊ะแย่งจานสุดท้าย
  perform 1 from menus where stock_left is not null and id in (select (e->>'menu_id')::uuid from jsonb_array_elements(p_items) e) order by id for update;

  for it in select e, (ord - 1)::int as idx from jsonb_array_elements(p_items) with ordinality t(e, ord) order by ord loop
    v_why := null; v_opt := '{}'; v_name := null;
    v_line_qty := (it.e->>'qty')::int;
    v_th := p_order_type = 'takehome' or coalesce((it.e->>'takehome')::boolean, false);
    select * into m from menus where id = (it.e->>'menu_id')::uuid;
    if not found then
      v_why := 'sold_out';
    else
      v_name := m.item_th;
      if m.status in ('หมด','ไม่พร้อม','ลบ') then v_why := 'sold_out';
      elsif m.status = 'TH_Only' and p_order_type = 'dine_in' then v_why := 'takehome_only';
      elsif v_th and not m.allow_takehome then v_why := 'no_takehome';
      elsif m.station_th = 'หมูกระทะ' and m.item_th <> c_starter and not v_has_starter then v_why := 'starter';
      end if;
      v_unit := case when coalesce(m.new_price,0) > 0 then m.new_price else m.price end;
      v_known := 0;
      v_sent := case when jsonb_typeof(it.e->'options') = 'array' then jsonb_array_length(it.e->'options') else 0 end;
      if v_why is null and jsonb_typeof(m.options_config) = 'array' then
        for g in select c, (ord - 1)::int as gi from jsonb_array_elements(m.options_config) with ordinality t(c, ord) order by ord loop
          v_picked := 0;
          for o in
            select oi.name_th, coalesce(oi.extra_price,0) as extra, oi.status
              from jsonb_array_elements(case when v_sent > 0 then it.e->'options' else '[]'::jsonb end) with ordinality s(x, xo)
              join option_items oi on oi.id::text = s.x->>'id'
             where s.x->>'g' = g.gi::text and g.c->'item_ids' ? (s.x->>'id') order by xo
          loop
            v_picked := v_picked + 1; v_known := v_known + 1;
            if o.status = 'หมด' then v_why := 'option_out'; end if;
            v_unit := v_unit + o.extra;
            v_opt := v_opt || (coalesce(g.c->>'label_th','') || ': ' || o.name_th || case when o.extra > 0 then '(+' || trim_scale(o.extra)::text || ')' else '' end);
          end loop;
          if coalesce(g.c->>'selection_type','') <> 'multiple' and v_picked <> 1 and v_why is null then v_why := 'option_changed'; end if;
        end loop;
      end if;
      if v_why is null and v_known <> v_sent then v_why := 'option_changed'; end if;
      if v_why is null and m.stock_left is not null then
        select sum((e->>'qty')::int) into v_want from jsonb_array_elements(p_items) e where (e->>'menu_id')::uuid = m.id;
        if v_want > m.stock_left then v_why := 'not_enough'; end if;
      end if;
    end if;

    if v_why is not null then
      v_bad := v_bad || jsonb_build_object('idx', it.idx, 'name', v_name, 'why', v_why, 'left', case when v_why = 'not_enough' then m.stock_left end);
    else
      v_total := v_total + v_unit * v_line_qty;
      if p_order_type <> 'takehome' and v_th then v_fee := v_fee + box_fee() * v_line_qty; end if;
      v_lines := v_lines || jsonb_build_object('menu_id', m.id, 'name', m.item_th, 'kds', coalesce(nullif(m.kds_station,''), m.station_th),
        'price', m.price, 'unit', v_unit, 'qty', v_line_qty, 'th', v_th,
        'opt', nullif(array_to_string(v_opt, ' | '), ''), 'sel', coalesce(it.e->'options','[]'::jsonb),
        -- ตัด < > ออก กันโค้ดแฝงในหมายเหตุไปทำงานที่หน้าครัว/พนักงาน
        'note', nullif(left(translate(btrim(coalesce(it.e->>'note','')), '<>', ''), 200), ''));
    end if;
  end loop;

  if jsonb_array_length(v_bad) > 0 then return jsonb_build_object('ok',false,'reason','items_unavailable','bad',v_bad); end if;
  v_total := v_total + v_fee;
  if p_expected_total is not null and abs(p_expected_total - v_total) > 0.01 then
    return jsonb_build_object('ok',false,'reason','price_changed','total',v_total);
  end if;

  if p_order_type = 'takehome' then select s.session_id, s.token into v_session_id, v_token from get_or_create_takehome_session() s;
  elsif p_order_type = 'staff' then select s.session_id, s.token into v_session_id, v_token from get_or_create_staff_session() s;
  end if;

  begin
    insert into orders (order_key, session_id, table_id, order_type, note, staff_name, th_code, status, is_takehome, payment_method, customer_name, customer_phone)
    values (p_order_key, v_session_id, v_table, p_order_type, translate(v_note,'<>',''), translate(left(p_staff_name,80),'<>',''),
      case when p_order_type = 'takehome' then translate(left(p_th_code,20),'<>','') end, 'pending', p_order_type = 'takehome',
      case when p_order_type = 'takehome' then p_payment_method end,
      nullif(translate(left(coalesce(p_customer_name,''),80),'<>',''),''), nullif(regexp_replace(left(coalesce(p_customer_phone,''),20),'[^0-9+]','','g'),''))
    returning id into v_order_id;
  exception when unique_violation then
    select id into v_order_id from orders where order_key = p_order_key;
    return jsonb_build_object('ok',true,'order_id',v_order_id,'duplicate',true);
  end;

  insert into order_items (order_id, menu_id, item_name_th, kds_station, quantity, unit_price, total_price, option, note, status, session_token, is_takehome, takehome_surcharge, selected_options)
  select v_order_id, (l->>'menu_id')::uuid, l->>'name', l->>'kds', 1, (l->>'price')::numeric, (l->>'unit')::numeric + case when v_fee > 0 and (l->>'th')::boolean then box_fee() else 0 end, l->>'opt', l->>'note', 'pending', v_token, (l->>'th')::boolean, v_fee > 0 and (l->>'th')::boolean, l->'sel'
    from jsonb_array_elements(v_lines) with ordinality t(l, ord), generate_series(1, (l->>'qty')::int) order by ord;

  return jsonb_build_object('ok',true,'order_id',v_order_id,'total',v_total);
end;
$function$
;

-- ── สัญญาณสด: พนักงานฟังช่องลับ ลูกค้าฟังช่องของบิลตัวเอง (ส่งแค่ "มีอะไรเปลี่ยน" แล้วหน้าเว็บไปโหลดเอง) ──
create or replace function app.bcast() returns trigger language plpgsql security definer set search_path = '' as $$
declare v jsonb; v_tok text; v_topic text := (select 'staff:' || value from app.config where key = 'staff_topic');
begin
  if tg_op = 'DELETE' then select jsonb_agg(to_jsonb(x)) into v from (select * from oldrows limit 100) x;
  else select jsonb_agg(to_jsonb(x)) into v from (select * from newrows limit 100) x; end if;
  if v is null then return null; end if;
  perform realtime.send(jsonb_build_object('table', tg_table_name, 'op', tg_op, 'rows',
    (select jsonb_agg((select jsonb_object_agg(k, r -> k) from unnest(tg_argv) k where r ? k)) from jsonb_array_elements(v) r)), 'c', v_topic, false);
  if tg_table_name = 'order_items' then
    for v_tok in select distinct r ->> 'session_token' from jsonb_array_elements(v) r where r ->> 'session_token' is not null and r ->> 'session_token' !~ '^(TH|STAFF)-' loop
      perform realtime.send('{"k":"orders"}'::jsonb, 'c', 'tbl:' || v_tok, false);
    end loop;
  elsif tg_table_name = 'sessions' and tg_op = 'UPDATE' then
    for v_tok in select r ->> 'token' from jsonb_array_elements(v) r where r ->> 'session_type' = 'dine_in' loop
      perform realtime.send('{"k":"session"}'::jsonb, 'c', 'tbl:' || v_tok, false);
    end loop;
  end if;
  return null;
end $$;
do $m$
declare t text; cols text; e text;
begin
  foreach t in array array['orders','order_items','sessions','tables','menu_status_logs'] loop
    cols := case t when 'orders' then $c$'id','order_type','table_id','staff_name','note','th_code','status'$c$
      when 'order_items' then $c$'id','order_id','kds_station','status','is_takehome','session_token'$c$
      when 'sessions' then $c$'id','table_id','is_active'$c$ when 'tables' then $c$'id','status'$c$
      else $c$'menu_id','item_name_th','new_status','station_th'$c$ end;
    foreach e in array case when t = 'menu_status_logs' then array['insert'] else array['insert','update','delete'] end loop
      execute format('drop trigger if exists zz_bcast_%s on public.%I', e, t);
      execute format('create trigger zz_bcast_%s after %s on public.%I referencing %s for each statement execute function app.bcast(%s)', e, e, t,
        case e when 'delete' then 'old table as oldrows' else 'new table as newrows' end, cols);
    end loop;
  end loop;
end $m$;

-- ── ใครแก้คอลัมน์ไหนได้ ──
create or replace function app.write_guard() returns trigger language plpgsql set search_path = '' as $$
declare v_role text; v_ok text[];
begin
  if current_user <> 'anon' then return new; end if; -- ฟังก์ชันของระบบ/ผู้ดูแลฐานข้อมูล
  v_role := public.vt_role();
  if v_role = 'admin' then return new; end if;
  -- menus.kds_station เป็นคอลัมน์คำนวณ ค่าใน new ยังว่างตอน before trigger จึงต้องข้าม (ต้นทาง station_th ยังถูกตรวจ)
  v_ok := case tg_table_name when 'menus' then array['status','stock_left','kds_station'] when 'option_items' then array['status']
    when 'order_items' then case v_role when 'kds' then array['status','served_at','cancelled_at','cancelled_by']
      when 'staff' then array['status','served_at','cancelled_at','cancelled_by','picked_at','option','note','is_takehome','takehome_surcharge','total_price','is_printed'] else '{}' end else '{}' end;
  if (to_jsonb(new) - v_ok) is distinct from (to_jsonb(old) - v_ok) then raise exception 'ไม่มีสิทธิ์แก้ข้อมูลส่วนนี้' using errcode = '42501'; end if;
  if tg_table_name = 'menus' then
    if new.status = 'ลบ' then raise exception 'ลบเมนูได้ที่หน้า admin เท่านั้น' using errcode = '42501'; end if;
  elsif tg_table_name = 'order_items' then
    if new.total_price - old.total_price <> public.box_fee() * (coalesce(new.takehome_surcharge, false)::int - coalesce(old.takehome_surcharge, false)::int) then
      raise exception 'แก้ราคาในบิลไม่ได้' using errcode = '42501'; end if;
  end if;
  return new;
end $$;
do $m$ declare t text; begin foreach t in array array['menus','option_items','order_items'] loop
  execute format('drop trigger if exists a_write_guard on public.%I', t);
  execute format('create trigger a_write_guard before update on public.%I for each row execute function app.write_guard()', t);
end loop; end $m$;
alter function public.fn_log_menu_status_change() security definer set search_path = public, pg_temp;
alter function public.log_option_status_change() security definer set search_path = public, pg_temp;
alter function public.ensure_virtual_tables() set search_path = public, pg_temp;
alter function public.update_updated_at() set search_path = public, pg_temp;
alter function public.reset_options_daily() set search_path = public, pg_temp;
alter function public.get_or_create_staff_session() set search_path = public, pg_temp;
alter function public.get_or_create_takehome_session() set search_path = public, pg_temp;
alter table public.orders add column if not exists notified_at timestamptz;

-- ── ปิดประตูทั้งหมด แล้วเปิดเฉพาะที่จำเป็น ──
do $m$ declare r record; begin
  for r in select tablename, policyname from pg_policies where schemaname = 'public' loop execute format('drop policy %I on public.%I', r.policyname, r.tablename); end loop;
  for r in select c.relname from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind = 'r' loop execute format('alter table public.%I enable row level security', r.relname); end loop;
  for r in select p.oid::regprocedure f from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prokind = 'f' loop execute format('revoke all on function %s from public, anon, authenticated', r.f); end loop;
end $m$;
revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
alter default privileges in schema public revoke all on functions from anon, authenticated;
alter default privileges revoke execute on functions from public;

grant execute on function public.vt_role(), public.box_fee(), public.staff_login(text, text), public.staff_me(), public.staff_logout(), public.admin_set_pin(text, text, text), public.admin_kick_all(), public.admin_new_link(text),
  public.table_enter(text, text), public.session_get(text), public.session_orders(text), public.order_landed(text), public.link_check(text, text), public.waiter_table(text, text, boolean),
  public.open_table(text, integer, integer), public.close_bill(uuid), public.move_table(uuid, text, text), public.reopen_table(uuid),
  public.place_order(text, text, jsonb, uuid, text, text, text, text, integer, text, text, text, numeric, text) to anon;

-- เมนู: ทุกคนอ่านได้
grant select on public.menus, public.stations, public.option_items, public.banners to anon;
create policy read_all on public.menus for select to anon using (true);
create policy read_all on public.stations for select to anon using (true);
create policy read_all on public.option_items for select to anon using (true);
create policy read_all on public.banners for select to anon using (true);
-- ข้อมูลร้าน: เฉพาะเครื่องที่ใส่ PIN แล้ว
grant select on public.tables, public.sessions, public.orders, public.order_items, public.menu_status_logs, public.dashboard_settings to anon;
create policy staff_read on public.tables for select to anon using ((select public.vt_role()) is not null);
create policy staff_read on public.sessions for select to anon using ((select public.vt_role()) is not null);
create policy staff_read on public.orders for select to anon using ((select public.vt_role()) is not null);
create policy staff_read on public.order_items for select to anon using ((select public.vt_role()) is not null);
create policy staff_read on public.menu_status_logs for select to anon using ((select public.vt_role()) is not null);
create policy dash_read on public.dashboard_settings for select to anon using ((select public.vt_role()) in ('dashboard','admin'));
-- admin
grant insert, update on public.menus, public.stations, public.option_items, public.banners, public.tables to anon;
grant delete on public.banners to anon;
create policy admin_add on public.menus for insert to anon with check ((select public.vt_role()) = 'admin');
create policy admin_add on public.stations for insert to anon with check ((select public.vt_role()) = 'admin');
create policy admin_add on public.option_items for insert to anon with check ((select public.vt_role()) = 'admin');
create policy admin_add on public.banners for insert to anon with check ((select public.vt_role()) = 'admin');
create policy admin_add on public.tables for insert to anon with check ((select public.vt_role()) = 'admin');
create policy admin_edit on public.stations for update to anon using ((select public.vt_role()) = 'admin') with check ((select public.vt_role()) = 'admin');
create policy admin_edit on public.banners for update to anon using ((select public.vt_role()) = 'admin') with check ((select public.vt_role()) = 'admin');
create policy admin_edit on public.tables for update to anon using ((select public.vt_role()) = 'admin') with check ((select public.vt_role()) = 'admin');
create policy admin_del on public.banners for delete to anon using ((select public.vt_role()) = 'admin');
-- ครัว + admin (ครัวแก้ได้เฉพาะสถานะ/จำนวน ดู write_guard)
create policy kitchen_edit on public.menus for update to anon using ((select public.vt_role()) in ('kds','admin')) with check ((select public.vt_role()) in ('kds','admin'));
create policy kitchen_edit on public.option_items for update to anon using ((select public.vt_role()) in ('kds','admin')) with check ((select public.vt_role()) in ('kds','admin'));
-- แคชเชียร์
grant update (discount, payment_method) on public.sessions to anon;
create policy staff_edit on public.sessions for update to anon using ((select public.vt_role()) in ('staff','admin')) with check ((select public.vt_role()) in ('staff','admin') and discount in (0, 5, 10));
grant update (note, status, payment_method, th_handover_at) on public.orders to anon;
create policy staff_edit on public.orders for update to anon using ((select public.vt_role()) in ('staff','admin')) with check ((select public.vt_role()) in ('staff','admin'));
grant update (status, served_at, cancelled_at, cancelled_by, picked_at, option, note, is_takehome, takehome_surcharge, total_price, is_printed, kds_station) on public.order_items to anon;
create policy work_edit on public.order_items for update to anon using ((select public.vt_role()) in ('kds','staff','admin')) with check ((select public.vt_role()) in ('kds','staff','admin'));
grant insert (order_id, item_name_th, quantity, unit_price, total_price, status, served_at, session_token, kds_station), delete on public.order_items to anon;
create policy box_add on public.order_items for insert to anon with check ((select public.vt_role()) in ('staff','admin') and item_name_th = 'ค่ากล่องกลับบ้าน' and total_price = public.box_fee() and quantity = 1);
create policy box_undo on public.order_items for delete to anon using ((select public.vt_role()) in ('staff','admin') and item_name_th = 'ค่ากล่องกลับบ้าน' and created_at > now() - interval '1 hour');
-- dashboard
grant insert, update on public.dashboard_settings to anon;
create policy dash_add on public.dashboard_settings for insert to anon with check ((select public.vt_role()) in ('dashboard','admin'));
create policy dash_edit on public.dashboard_settings for update to anon using ((select public.vt_role()) in ('dashboard','admin')) with check ((select public.vt_role()) in ('dashboard','admin'));

-- ช่องสัญญาณสดแบบเดิมเหลือเฉพาะข้อมูลที่ทุกคนอ่านได้อยู่แล้ว
do $m$ declare t text; begin foreach t in array array['tables','sessions','orders','order_items','menu_status_logs','option_status_logs'] loop
  if exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t) then execute format('alter publication supabase_realtime drop table public.%I', t); end if;
end loop; end $m$;
