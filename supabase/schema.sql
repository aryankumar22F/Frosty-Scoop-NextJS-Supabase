create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  display_name text not null default '',
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null,
  price numeric(10, 2) not null check (price > 0),
  category text not null check (category in ('Scoops', 'Sundaes', 'Shakes', 'Special Flavours')),
  image_url text not null,
  badge text,
  featured boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.favourites (
  user_id uuid not null references auth.users (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete restrict,
  customer_name text not null,
  phone text not null,
  address text not null,
  status text not null default 'pending'
    check (status in ('pending', 'preparing', 'ready', 'completed', 'cancelled')),
  subtotal numeric(10, 2) not null check (subtotal >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  product_name text not null,
  quantity integer not null check (quantity between 1 and 25),
  unit_price numeric(10, 2) not null check (unit_price > 0)
);

create index if not exists orders_user_created_idx
  on public.orders (user_id, created_at desc);
create index if not exists products_active_category_idx
  on public.products (active, category);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

create or replace function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'display_name', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.create_profile_for_new_user();

alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.favourites enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

drop policy if exists "Profiles are visible to their owner or admins" on public.profiles;
create policy "Profiles are visible to their owner or admins"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));

drop policy if exists "Active products are public" on public.products;
create policy "Active products are public"
  on public.products for select to anon, authenticated
  using (active or (select public.is_admin()));

drop policy if exists "Admins manage products" on public.products;
create policy "Admins manage products"
  on public.products for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Users read their own favourites" on public.favourites;
create policy "Users read their own favourites"
  on public.favourites for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "Users add their own favourites" on public.favourites;
create policy "Users add their own favourites"
  on public.favourites for insert to authenticated
  with check (user_id = (select auth.uid()));

drop policy if exists "Users remove their own favourites" on public.favourites;
create policy "Users remove their own favourites"
  on public.favourites for delete to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "Users and admins read orders" on public.orders;
create policy "Users and admins read orders"
  on public.orders for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

drop policy if exists "Users create their own orders" on public.orders;
create policy "Users create their own orders"
  on public.orders for insert to authenticated
  with check (user_id = (select auth.uid()));

drop policy if exists "Admins update orders" on public.orders;
create policy "Admins update orders"
  on public.orders for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Users and admins read order items" on public.order_items;
create policy "Users and admins read order items"
  on public.order_items for select to authenticated
  using (
    (select public.is_admin())
    or exists (
      select 1
      from public.orders
      where orders.id = order_items.order_id
        and orders.user_id = (select auth.uid())
    )
  );

drop policy if exists "Users add items to their own orders" on public.order_items;
create policy "Users add items to their own orders"
  on public.order_items for insert to authenticated
  with check (
    exists (
      select 1
      from public.orders
      where orders.id = order_items.order_id
        and orders.user_id = (select auth.uid())
    )
  );

grant select on public.profiles to authenticated;
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
grant select, insert, delete on public.favourites to authenticated;
grant select, insert, update on public.orders to authenticated;
grant select, insert on public.order_items to authenticated;

create or replace function public.place_order(
  p_customer_name text,
  p_phone text,
  p_address text,
  p_items jsonb
)
returns uuid
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  v_user_id uuid := auth.uid();
  v_order_id uuid;
  v_subtotal numeric(10, 2);
  v_item_count integer;
  v_valid_product_count integer;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  if length(trim(p_customer_name)) not between 2 and 100
    or length(trim(p_phone)) < 7
    or length(trim(p_address)) not between 8 and 500 then
    raise exception 'Invalid customer details';
  end if;

  if p_items is null
    or jsonb_typeof(p_items) <> 'array'
    or jsonb_array_length(p_items) not between 1 and 30 then
    raise exception 'Invalid order items';
  end if;

  if exists (
    select 1
    from jsonb_to_recordset(p_items) as item(product_id uuid, quantity integer)
    where item.quantity not between 1 and 25
  ) then
    raise exception 'Invalid item quantity';
  end if;

  if exists (
    select 1
    from jsonb_to_recordset(p_items) as item(product_id uuid, quantity integer)
    group by item.product_id
    having sum(item.quantity) > 25
  ) then
    raise exception 'Item quantity exceeds limit';
  end if;

  select count(*), count(product.id)
  into v_item_count, v_valid_product_count
  from jsonb_to_recordset(p_items) as item(product_id uuid, quantity integer)
  left join public.products as product
    on product.id = item.product_id and product.active;

  if v_item_count <> v_valid_product_count then
    raise exception 'A product is no longer available';
  end if;

  select round(sum(product.price * item.quantity), 2)
  into v_subtotal
  from jsonb_to_recordset(p_items) as item(product_id uuid, quantity integer)
  join public.products as product
    on product.id = item.product_id and product.active;

  insert into public.orders (user_id, customer_name, phone, address, subtotal)
  values (v_user_id, trim(p_customer_name), trim(p_phone), trim(p_address), v_subtotal)
  returning id into v_order_id;

  insert into public.order_items (order_id, product_id, product_name, quantity, unit_price)
  select v_order_id, product.id, product.name, sum(item.quantity), product.price
  from jsonb_to_recordset(p_items) as item(product_id uuid, quantity integer)
  join public.products as product
    on product.id = item.product_id and product.active
  group by product.id, product.name, product.price;

  return v_order_id;
end;
$$;

revoke all on function public.place_order(text, text, text, jsonb) from public;
grant execute on function public.place_order(text, text, text, jsonb) to authenticated;
