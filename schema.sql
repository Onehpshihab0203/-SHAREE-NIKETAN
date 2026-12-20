-- Sharee Niketan: Supabase (PostgreSQL) schema
-- Supabase Dashboard > SQL Editor > New query > paste this whole file > Run

create extension if not exists "pgcrypto";

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  name_bn text,
  category text not null default 'saree',      -- saree | bangle | any new category
  description text,
  price integer not null,
  old_price integer,
  stock integer not null default 0,
  stock_cap integer,                           -- full-stock level for the stock bar (optional)
  image_url text,
  is_new boolean default false,
  is_trending boolean default false,
  active boolean default true,
  created_at timestamptz default now()
);

create table if not exists coupons (
  code text primary key,
  percent integer not null check (percent between 1 and 90),
  min_order integer default 0,
  active boolean default true
);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  order_no text unique not null,
  customer_name text,
  phone text not null,
  address text not null,
  payment text default 'COD',
  items jsonb not null,
  subtotal integer not null,
  discount integer default 0,
  delivery integer default 0,
  total integer not null,
  coupon text,
  status text default 'new',                   -- new | confirmed | packing | shipped | delivered | cancelled
  created_at timestamptz default now()
);

create table if not exists settings (
  key text primary key,
  value text
);

-- Row Level Security: public can read the shop, only logged-in admin can change it
alter table products enable row level security;
alter table coupons  enable row level security;
alter table orders   enable row level security;
alter table settings enable row level security;

create policy "public read products" on products for select using (active = true or auth.role() = 'authenticated');
create policy "admin write products" on products for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

create policy "public read coupons" on coupons for select using (true);
create policy "admin write coupons" on coupons for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

create policy "public read settings" on settings for select using (true);
create policy "admin write settings" on settings for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

create policy "admin read orders" on orders for select using (auth.role() = 'authenticated');
create policy "admin update orders" on orders for update using (auth.role() = 'authenticated');
create policy "admin delete orders" on orders for delete using (auth.role() = 'authenticated');
-- customers place orders only through the function below

create or replace function place_order(o jsonb) returns text
language plpgsql security definer as $$
declare item jsonb; ono text;
begin
  ono := 'SN-' || to_char(now(), 'YYMMDD') || '-' || lpad((floor(random()*9000)+1000)::text, 4, '0');
  insert into orders(order_no, customer_name, phone, address, payment, items, subtotal, discount, delivery, total, coupon)
  values (ono, o->>'customer_name', o->>'phone', o->>'address', o->>'payment', o->'items',
          (o->>'subtotal')::int, (o->>'discount')::int, (o->>'delivery')::int, (o->>'total')::int, o->>'coupon');
  for item in select * from jsonb_array_elements(o->'items') loop
    update products set stock = greatest(stock - (item->>'qty')::int, 0) where id = (item->>'id')::uuid;
  end loop;
  return ono;
end $$;
grant execute on function place_order(jsonb) to anon, authenticated;

-- Analytics: product views / add-to-cart events
create table if not exists product_events (
  id bigserial primary key,
  product_id uuid references products(id) on delete cascade,
  type text not null check (type in ('view','cart')),
  created_at timestamptz default now()
);
alter table product_events enable row level security;
create policy "anyone can log events" on product_events for insert with check (true);
create policy "admin read events" on product_events for select using (auth.role() = 'authenticated');

-- Image storage bucket
insert into storage.buckets (id, name, public) values ('products', 'products', true) on conflict do nothing;
create policy "public read images" on storage.objects for select using (bucket_id = 'products');
create policy "admin upload images" on storage.objects for insert with check (bucket_id = 'products' and auth.role() = 'authenticated');
create policy "admin update images" on storage.objects for update using (bucket_id = 'products' and auth.role() = 'authenticated');
create policy "admin delete images" on storage.objects for delete using (bucket_id = 'products' and auth.role() = 'authenticated');

-- Starter data
insert into settings(key, value) values
 ('shop_name','Sharee Niketan'),
 ('whatsapp','8801700000000'),
 ('announcement','Winter collection sale is on'),
 ('sale_end', (now() + interval '16 days')::text),
 ('free_delivery_min','5000'),
 ('delivery_fee','100')
on conflict do nothing;

insert into coupons(code, percent, min_order) values ('SN10', 10, 0) on conflict do nothing;

insert into products(name, name_bn, category, description, price, old_price, stock, is_new, is_trending, image_url) values
 ('Cream Organza Saree with Copper Embroidery','কপার এমব্রয়ডারি ক্রিম অর্গানজা শাড়ি','saree','Lightweight organza with a scalloped border, copper-thread embroidery and stone detailing.',3500,4200,5,true,true,'images/saree-1.jpg'),
 ('Peach Organza Saree with Copper Embroidery','কপার এমব্রয়ডারি পিচ অর্গানজা শাড়ি','saree','Floral motifs and stonework make this a graceful choice for parties and weddings.',3500,null,8,true,false,'images/saree-2.jpg'),
 ('Maroon Organza Saree with Copper Embroidery','কপার এমব্রয়ডারি মেরুন অর্গানজা শাড়ি','saree','Golden copper embroidery adds a rich finish to the deep maroon shade.',3600,null,3,false,true,'images/saree-3.jpg'),
 ('Purple Organza Saree with Copper Embroidery','কপার এমব্রয়ডারি পার্পল অর্গানজা শাড়ি','saree','A beautiful embroidered border paired with a luminous purple tone.',3600,null,3,false,false,'images/saree-4.jpg'),
 ('Green Saree with Rose Embroidery','রোজ এমব্রয়ডারি সবুজ শাড়ি','saree','Diagonal lines, red rose motifs and a delicate lattice border.',3800,4500,2,false,true,'images/saree-5.jpg'),
 ('Pastel Pink and Mint Silk-Thread Bangle Set','প্যাস্টেল পিংক ও মিন্ট সিল্ক-থ্রেড চুড়ি সেট','bangle','A soft pastel pairing for a light, elegant party look. Sold as a set.',380,null,12,false,false,'images/bangle-3.jpg'),
 ('Red and Gold Bridal Silk-Thread Bangle Set','লাল ও সোনালি বিয়ের সিল্ক-থ্রেড চুড়ি সেট','bangle','A bridal red-and-gold set finished with detailed kundan work.',650,750,8,true,false,'images/bangle-5.jpg'),
 ('Black Silk-Thread Bangle Set','কালো সিল্ক-থ্রেড চুড়ি সেট','bangle','Black silk-thread bangles with pearl and mirror detailing. Sold as a set.',420,null,10,false,false,'images/bangle-4.jpg'),
 ('Purple Mirror-Work Bangle Set','পার্পল মিরর-ওয়ার্ক চুড়ি সেট','bangle','Purple silk-thread bangles with mirror work and silver beads. Sold as a set.',480,null,6,false,false,'images/bangle-1.jpg');

insert into settings(key, value) values
 ('theme_color','#8a1538'),
  ('logo_url','images/logo.png'),
 ('hero_1','images/campaign-black-saree.jpg'),
 ('hero_2','images/campaign-green-saree.jpg'),
 ('hero_3','images/campaign-red-saree.jpg'),
 ('hero_sale','images/bangle-extra.jpg')
on conflict do nothing;
