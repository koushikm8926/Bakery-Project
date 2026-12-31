-- Sandton Bakery database schema (PostgreSQL / Neon).
-- Idempotent: safe to run repeatedly with `npm run db:setup`.

-- ---------------------------------------------------------------------
-- Accounts. Firebase Authentication handles sign-in; "user".id is the Firebase uid.
-- session, account, verification and "rateLimit" are left from the previous
-- auth library; account holds the password hashes scripts/firebase-import-users.mjs reads.
-- ---------------------------------------------------------------------
create table if not exists "user" (
  id              text primary key,
  name            text not null,
  email           text not null unique,
  "emailVerified" boolean not null default false,
  image           text,
  "createdAt"     timestamptz not null default now(),
  "updatedAt"     timestamptz not null default now(),
  role            text not null default 'customer'
                  check (role in ('customer', 'staff', 'manager', 'admin')),
  phone           text
);

create table if not exists session (
  id          text primary key,
  "expiresAt" timestamptz not null,
  token       text not null unique,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now(),
  "ipAddress" text,
  "userAgent" text,
  "userId"    text not null references "user"(id) on delete cascade
);
create index if not exists session_user_idx on session ("userId");

create table if not exists account (
  id                      text primary key,
  "accountId"             text not null,
  "providerId"            text not null,
  "userId"                text not null references "user"(id) on delete cascade,
  "accessToken"           text,
  "refreshToken"          text,
  "idToken"               text,
  "accessTokenExpiresAt"  timestamptz,
  "refreshTokenExpiresAt" timestamptz,
  scope                   text,
  password                text,
  "createdAt"             timestamptz not null default now(),
  "updatedAt"             timestamptz not null default now()
);
create index if not exists account_user_idx on account ("userId");

create table if not exists verification (
  id          text primary key,
  identifier  text not null,
  value       text not null,
  "expiresAt" timestamptz not null,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now()
);

create table if not exists "rateLimit" (
  id            text primary key,
  key           text not null unique,
  count         integer not null,
  "lastRequest" bigint not null
);

-- ---------------------------------------------------------------------
-- Catalogue
-- ---------------------------------------------------------------------
create table if not exists categories (
  id    text primary key,                 -- slug, e.g. 'cakes'
  name  text not null,
  image text,
  sort  integer not null default 0
);

create table if not exists products (
  id                   text primary key default ('p_' || substr(md5(random()::text), 1, 10)),
  slug                 text not null unique,
  name                 text not null,
  category_id          text not null references categories(id) on update cascade,
  short_description    text not null default '',
  description          text not null default '',
  price                integer not null check (price >= 0),      -- Rand, base / smallest size
  original_price       integer check (original_price >= 0),
  image                text not null default '',
  gallery              text[] not null default '{}',
  sizes                jsonb not null default '[]',              -- [{ "label": "1kg", "price": 944 }]
  flavours             text[] not null default '{}',
  is_eggless           boolean not null default true,            -- default egg preference
  egg_option           boolean not null default false,           -- customer can choose veg / non-veg
  is_bestseller        boolean not null default false,
  is_new               boolean not null default false,
  in_stock             boolean not null default true,
  active               boolean not null default true,            -- hidden from the shop when false
  ingredients          text[] not null default '{}',
  highlights           text[] not null default '{}',
  storage_instructions text,
  delivery_info        text,
  rating               numeric(2, 1) not null default 5.0,
  reviews_count        integer not null default 0,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);
-- How many are left. Null means it isn't counted.
alter table products add column if not exists stock integer check (stock >= 0);
create index if not exists products_category_idx on products (category_id);

-- ---------------------------------------------------------------------
-- Orders
-- ---------------------------------------------------------------------
create table if not exists orders (
  id              serial primary key,
  code            text not null unique,                        -- '#SB123456'
  user_id         text references "user"(id) on delete set null,
  customer_name   text not null,
  customer_email  text not null,
  customer_phone  text not null,
  address         text not null,
  delivery_date   date not null,
  delivery_slot   text not null,
  notes           text,
  subtotal        integer not null,
  delivery_charge integer not null default 0,
  discount        integer not null default 0,
  total           integer not null,
  coupon_code     text,
  status          text not null default 'pending'
                  check (status in ('pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled')),
  payment_method  text not null check (payment_method in ('cod', 'online', 'eft')),
  payment_status  text not null default 'unpaid'
                  check (payment_status in ('unpaid', 'partially_paid', 'paid', 'partially_refunded', 'refunded')),
  amount_paid     integer not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index if not exists orders_created_idx on orders (created_at desc);
create index if not exists orders_email_idx on orders (lower(customer_email));
create index if not exists orders_user_idx on orders (user_id);

create table if not exists order_items (
  id         serial primary key,
  order_id   integer not null references orders(id) on delete cascade,
  product_id text references products(id) on delete set null,
  name       text not null,
  image      text,
  size       text,
  is_eggless boolean not null default true,
  unit_price integer not null,
  quantity   integer not null check (quantity > 0)
);
-- True when the item was taken from a counted stock, so cancelling the order gives it back.
alter table order_items add column if not exists stock_taken boolean not null default false;
create index if not exists order_items_order_idx on order_items (order_id);

-- ---------------------------------------------------------------------
-- Custom cake requests
-- ---------------------------------------------------------------------
create table if not exists custom_orders (
  id               serial primary key,
  code             text not null unique,                       -- '#CC12345'
  user_id          text references "user"(id) on delete set null,
  customer_name    text not null,
  customer_email   text not null,
  customer_phone   text not null,
  occasion         text,
  shape            text,
  tiers            text,
  flavour          text,
  size             text,
  is_eggless       boolean not null default true,
  message          text,
  notes            text,
  reference_images text[] not null default '{}',
  delivery_date    date,
  estimate         integer,                                    -- estimate shown to the customer
  quoted_price     integer,                                    -- price set by the bakery
  amount_paid      integer not null default 0,
  status           text not null default 'new'
                   check (status in ('new', 'quoted', 'confirmed', 'in_progress', 'ready', 'delivered', 'cancelled')),
  admin_notes      text,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index if not exists custom_orders_created_idx on custom_orders (created_at desc);

-- ---------------------------------------------------------------------
-- Payments ledger (orders and custom cakes)
-- ---------------------------------------------------------------------
create table if not exists payments (
  id              serial primary key,
  order_id        integer references orders(id) on delete cascade,
  custom_order_id integer references custom_orders(id) on delete cascade,
  kind            text not null check (kind in ('payment', 'advance', 'refund')),
  method          text not null check (method in ('online', 'cod', 'eft', 'cash', 'card')),
  amount          integer not null check (amount > 0),
  reference       text,
  note            text,
  recorded_by     text,
  created_at      timestamptz not null default now(),
  check (num_nonnulls(order_id, custom_order_id) = 1)
);
create index if not exists payments_created_idx on payments (created_at desc);
-- Payfast's own payment id. Unique, so a repeated notification is recorded once.
alter table payments add column if not exists payfast_payment_id text;
create unique index if not exists payments_payfast_idx on payments (payfast_payment_id);

-- ---------------------------------------------------------------------
-- Inventory
-- ---------------------------------------------------------------------
create table if not exists ingredients (
  id                  serial primary key,
  name                text not null unique,
  unit                text not null default 'kg',
  stock               numeric(12, 2) not null default 0 check (stock >= 0),
  low_stock_threshold numeric(12, 2) not null default 0,
  updated_at          timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Offers
-- ---------------------------------------------------------------------
create table if not exists coupons (
  code         text primary key,                               -- stored upper-case
  type         text not null check (type in ('percent', 'flat')),
  value        integer not null check (value > 0),
  min_subtotal integer not null default 0,
  max_uses     integer,
  used_count   integer not null default 0,
  expires_at   date,
  active       boolean not null default true,
  created_at   timestamptz not null default now()
);

create table if not exists banners (
  id         serial primary key,
  eyebrow    text,
  title      text not null,
  subtitle   text,
  badge      text,
  cta_label  text not null default 'Shop Now',
  link       text not null default '/shop',
  image      text not null,
  active     boolean not null default true,
  sort       integer not null default 0,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Settings and activity
-- ---------------------------------------------------------------------
create table if not exists settings (
  key   text primary key,
  value jsonb not null
);

create table if not exists activity_log (
  id         serial primary key,
  actor_id   text,
  actor_name text not null,
  action     text not null,
  entity     text not null,
  entity_id  text,
  created_at timestamptz not null default now()
);
create index if not exists activity_created_idx on activity_log (created_at desc);
