-- Skema database Kulakno (Group-Buying Bahan Baku & Kemasan)
-- Cara pakai: Supabase > SQL Editor > New query > tempel seluruh isi file ini > Run.
-- Aman dijalankan ulang.

-- 1. Tabel profil & role pengguna (terhubung ke auth.users)
create table if not exists public.profil_pengguna (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text,
  nama_lengkap text,
  role text not null default 'umkm' check (role in ('umkm', 'supplier', 'admin')),
  aktif boolean not null default true,
  created_at timestamptz not null default now()
);

-- 2. Tabel profil detail UMKM (pembeli kolektif)
create table if not exists public.profil_umkm (
  id bigint generated always as identity primary key,
  user_id uuid not null unique references auth.users(id) on delete cascade,
  nama_usaha text not null,
  jenis_usaha text,
  no_wa text,
  alamat_pengiriman text,
  created_at timestamptz not null default now()
);

-- 3. Tabel identitas & data sensitif supplier (RAHASIA: tidak boleh dibaca publik / UMKM)
create table if not exists public.profil_supplier (
  id bigint generated always as identity primary key,
  user_id uuid not null unique references auth.users(id) on delete cascade,
  kode_mitra text not null unique,
  nama_usaha text not null,
  kontak_wa text not null,
  alamat_gudang text not null,
  status_verifikasi text not null default 'menunggu' check (status_verifikasi in ('menunggu', 'terverifikasi', 'diblokir')),
  izin_upload boolean not null default false,
  created_at timestamptz not null default now()
);

-- 4. Tabel produk group-buying (mempertahankan kolom dasar + kuota 100%, harga grosir & status tayang)
create table if not exists public.produk (
  id bigint generated always as identity primary key,
  supplier_id bigint references public.profil_supplier(id) on delete restrict,
  nama text not null,
  harga integer not null check (harga >= 0),
  harga_grosir integer not null check (harga_grosir >= 0),
  satuan text not null default 'unit',
  target_kuota integer not null default 100 check (target_kuota > 0),
  kuota_terkumpul integer not null default 0 check (kuota_terkumpul >= 0),
  dp_persen integer not null default 30 check (dp_persen >= 0 and dp_persen <= 100),
  deskripsi text,
  foto_url text,
  kategori text,
  status_tayang text not null default 'menunggu_izin' check (status_tayang in ('menunggu_izin', 'aktif', 'nonaktif', 'kuota_tercapai')),
  urutan integer not null default 0,
  created_at timestamptz not null default now()
);

-- 5. Tabel PO / pesanan UMKM (simulasi DP mengurangi slot + pelunasan COD saat serah terima)
create table if not exists public.po_pesanan (
  id bigint generated always as identity primary key,
  kode_po text not null unique,
  umkm_user_id uuid not null references auth.users(id) on delete restrict,
  produk_id bigint not null references public.produk(id) on delete restrict,
  jumlah_slot integer not null check (jumlah_slot > 0),
  harga_satuan integer not null check (harga_satuan >= 0),
  total_tagihan integer not null check (total_tagihan >= 0),
  nominal_dp integer not null check (nominal_dp >= 0),
  sisa_cod integer not null check (sisa_cod >= 0),
  status_pembayaran text not null default 'dp_lunas_simulasi' check (status_pembayaran in ('dp_lunas_simulasi', 'lunas_cod', 'batal')),
  referensi_simulasi_dp text,
  status_po text not null default 'menunggu_kuota' check (status_po in ('menunggu_kuota', 'kuota_100', 'diproses_po', 'siap_serah_terima', 'selesai', 'dibatalkan')),
  cod_dilunasi_at timestamptz,
  created_at timestamptz not null default now()
);

-- 6. Tabel log aktivitas & kontrol PO/izin tayang
create table if not exists public.log_aktivitas (
  id bigint generated always as identity primary key,
  aktor_user_id uuid references auth.users(id) on delete set null,
  aktor_role text,
  aksi text not null,
  target_tabel text,
  target_id text,
  catatan text,
  created_at timestamptz not null default now()
);


-- 6b. MIGRASI tabel produk lama (template katalog UMKM) -> skema Kulakno
-- Aman diulang. Perlu karena "create table if not exists" melewati tabel lama,
-- sehingga kolom baru (status_tayang, dst.) tidak terbentuk dan policy di bawah error 42703.
alter table public.produk add column if not exists supplier_id bigint references public.profil_supplier(id) on delete restrict;
alter table public.produk add column if not exists harga_grosir integer not null default 0 check (harga_grosir >= 0);
alter table public.produk add column if not exists satuan text not null default 'unit';
alter table public.produk add column if not exists target_kuota integer not null default 100 check (target_kuota > 0);
alter table public.produk add column if not exists kuota_terkumpul integer not null default 0 check (kuota_terkumpul >= 0);
alter table public.produk add column if not exists dp_persen integer not null default 30 check (dp_persen >= 0 and dp_persen <= 100);
alter table public.produk add column if not exists deskripsi text;
alter table public.produk add column if not exists foto_url text;
alter table public.produk add column if not exists kategori text;
alter table public.produk add column if not exists urutan integer not null default 0;
alter table public.produk add column if not exists created_at timestamptz not null default now();
alter table public.produk add column if not exists status_tayang text not null default 'aktif';
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.produk'::regclass and conname = 'produk_status_tayang_check'
  ) then
    alter table public.produk add constraint produk_status_tayang_check
      check (status_tayang in ('menunggu_izin', 'aktif', 'nonaktif', 'kuota_tercapai'));
  end if;
end $$;
alter table public.produk alter column status_tayang set default 'menunggu_izin';
update public.produk set harga_grosir = harga where harga_grosir = 0;

-- Sequence kode PO (hindari bentrok kode acak)
create sequence if not exists public.po_kode_seq;

-- Helper fungsi cek role di server/database
create or replace function public.cek_role_pengguna(target_role text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profil_pengguna
    where user_id = auth.uid()
      and role = target_role
      and aktif = true
  );
$$;

-- 7. Row Level Security (RLS)
alter table public.profil_pengguna enable row level security;
alter table public.profil_umkm enable row level security;
alter table public.profil_supplier enable row level security;
alter table public.produk enable row level security;
alter table public.po_pesanan enable row level security;
alter table public.log_aktivitas enable row level security;

-- Bersihkan policy lama jika ada
drop policy if exists "admin_baca_produk" on public.produk;
drop policy if exists "admin_tambah_produk" on public.produk;
drop policy if exists "admin_ubah_produk" on public.produk;
drop policy if exists "admin_hapus_produk" on public.produk;

drop policy if exists "baca_profil_sendiri_atau_admin" on public.profil_pengguna;
drop policy if exists "admin_kelola_profil_pengguna" on public.profil_pengguna;
drop policy if exists "umkm_kelola_profil_sendiri" on public.profil_umkm;
drop policy if exists "admin_baca_profil_umkm" on public.profil_umkm;
drop policy if exists "supplier_baca_profil_sendiri" on public.profil_supplier;
drop policy if exists "admin_kelola_profil_supplier" on public.profil_supplier;

drop policy if exists "katalog_tayang_bisa_dibaca" on public.produk;
drop policy if exists "supplier_kelola_produk_sendiri" on public.produk;
drop policy if exists "admin_kelola_semua_produk" on public.produk;

drop policy if exists "umkm_baca_po_sendiri" on public.po_pesanan;
drop policy if exists "umkm_buat_po_sendiri" on public.po_pesanan;
drop policy if exists "admin_kelola_po" on public.po_pesanan;
drop policy if exists "admin_baca_log" on public.log_aktivitas;
drop policy if exists "pengguna_login_catat_log" on public.log_aktivitas;
drop policy if exists "admin_lihat_semua_produk" on public.produk;
drop policy if exists "admin_ubah_produk_izin" on public.produk;
drop policy if exists "admin_hapus_produk_terkelola" on public.produk;

-- Policy profil_pengguna
create policy "baca_profil_sendiri_atau_admin" on public.profil_pengguna
  for select to authenticated
  using (user_id = auth.uid() or public.cek_role_pengguna('admin'));

create policy "admin_kelola_profil_pengguna" on public.profil_pengguna
  for all to authenticated
  using (public.cek_role_pengguna('admin'))
  with check (public.cek_role_pengguna('admin'));

-- Policy profil_umkm
create policy "umkm_kelola_profil_sendiri" on public.profil_umkm
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "admin_baca_profil_umkm" on public.profil_umkm
  for select to authenticated
  using (public.cek_role_pengguna('admin'));

-- Policy profil_supplier (TIDAK boleh diakses publik atau UMKM)
create policy "supplier_baca_profil_sendiri" on public.profil_supplier
  for select to authenticated
  using (user_id = auth.uid() and public.cek_role_pengguna('supplier'));

create policy "admin_kelola_profil_supplier" on public.profil_supplier
  for all to authenticated
  using (public.cek_role_pengguna('admin'))
  with check (public.cek_role_pengguna('admin'));

-- Policy produk
create policy "katalog_tayang_bisa_dibaca" on public.produk
  for select to anon, authenticated
  using (status_tayang in ('aktif', 'kuota_tercapai'));

create policy "supplier_kelola_produk_sendiri" on public.produk
  for all to authenticated
  using (
    public.cek_role_pengguna('supplier')
    and exists (
      select 1 from public.profil_supplier ps
      where ps.id = produk.supplier_id
        and ps.user_id = auth.uid()
        and ps.status_verifikasi = 'terverifikasi'
        and ps.izin_upload = true
    )
  )
  with check (
    public.cek_role_pengguna('supplier')
    and exists (
      select 1 from public.profil_supplier ps
      where ps.id = produk.supplier_id
        and ps.user_id = auth.uid()
        and ps.status_verifikasi = 'terverifikasi'
        and ps.izin_upload = true
    )
  );

-- Admin memantau & mengatur izin tayang, TANPA insert barang atas nama supplier
create policy "admin_lihat_semua_produk" on public.produk
  for select to authenticated
  using (public.cek_role_pengguna('admin'));

create policy "admin_ubah_produk_izin" on public.produk
  for update to authenticated
  using (public.cek_role_pengguna('admin'))
  with check (public.cek_role_pengguna('admin'));

create policy "admin_hapus_produk_terkelola" on public.produk
  for delete to authenticated
  using (public.cek_role_pengguna('admin'));

-- Policy po_pesanan
create policy "umkm_baca_po_sendiri" on public.po_pesanan
  for select to authenticated
  using (umkm_user_id = auth.uid() and public.cek_role_pengguna('umkm'));

-- (Policy insert PO oleh UMKM sengaja DIHAPUS: PO hanya lahir dari fungsi DP di bawah,
--  agar UMKM tidak bisa mengisi nominal DP/harga sendiri.)

create policy "admin_kelola_po" on public.po_pesanan
  for all to authenticated
  using (public.cek_role_pengguna('admin'))
  with check (public.cek_role_pengguna('admin'));

-- Policy log_aktivitas
create policy "admin_baca_log" on public.log_aktivitas
  for select to authenticated
  using (public.cek_role_pengguna('admin'));

create policy "pengguna_login_catat_log" on public.log_aktivitas
  for insert to authenticated
  with check (aktor_user_id = auth.uid());

-- 8. Trigger pembatas supplier + fungsi atomik DP + COD
-- 8a. Supplier tidak boleh menayangkan sendiri / mengubah kuota, DP%, atau pemilik barang
create or replace function public.produk_batasi_supplier()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null
     and public.cek_role_pengguna('supplier')
     and not public.cek_role_pengguna('admin') then
    if tg_op = 'INSERT' then
      new.status_tayang := 'menunggu_izin';
      new.kuota_terkumpul := 0;
    elsif tg_op = 'UPDATE' then
      if new.status_tayang is distinct from old.status_tayang
         or new.kuota_terkumpul is distinct from old.kuota_terkumpul
         or new.dp_persen is distinct from old.dp_persen
         or new.supplier_id is distinct from old.supplier_id then
        raise exception 'Supplier tidak boleh mengubah status tayang, kuota terkumpul, DP, atau pemilik barang';
      end if;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_produk_batasi_supplier on public.produk;
create trigger trg_produk_batasi_supplier
  before insert or update on public.produk
  for each row execute function public.produk_batasi_supplier();

-- 8b. Inti simulasi DP: kunci slot, perbarui kuota 100%, buat PO (dipakai 2 fungsi di bawah)
create or replace function public.buat_po_dp_internal(
  p_uid uuid,
  p_produk_id bigint,
  p_jumlah_slot integer,
  p_referensi_dp text default null
)
returns table (
  po_id bigint,
  kode_po text,
  sisa_slot integer,
  kuota_terkumpul integer,
  target_kuota integer,
  total_tagihan integer,
  nominal_dp integer,
  sisa_cod integer
)
language plpgsql
security definer
set search_path = public
as $$
#variable_conflict use_column
declare
  v_prod record;
  v_sisa_slot integer;
  v_total integer;
  v_dp integer;
  v_cod integer;
  v_kuota_baru integer;
  v_kode text;
  v_po_id bigint;
begin
  if p_jumlah_slot is null or p_jumlah_slot <= 0 then
    raise exception 'Jumlah slot harus lebih dari 0';
  end if;

  select * into v_prod
  from public.produk p
  where p.id = p_produk_id
  for update;

  if not found then
    raise exception 'Produk tidak ditemukan';
  end if;

  if v_prod.status_tayang <> 'aktif' then
    raise exception 'Produk sedang tidak menerima pesanan baru';
  end if;

  v_sisa_slot := v_prod.target_kuota - v_prod.kuota_terkumpul;
  if p_jumlah_slot > v_sisa_slot then
    raise exception 'Jumlah slot melebihi sisa kuota tersedia (% slot tersisa)', v_sisa_slot;
  end if;

  v_kuota_baru := v_prod.kuota_terkumpul + p_jumlah_slot;
  v_total := v_prod.harga_grosir * p_jumlah_slot;
  v_dp := round(v_total * (v_prod.dp_persen::numeric / 100))::integer;
  v_cod := v_total - v_dp;
  v_kode := 'PO-KLK-' || to_char(now(), 'YYYYMMDD') || '-' || lpad(nextval('public.po_kode_seq')::text, 5, '0');

  update public.produk p
  set
    kuota_terkumpul = v_kuota_baru,
    status_tayang = case when v_kuota_baru >= p.target_kuota then 'kuota_tercapai' else p.status_tayang end
  where p.id = p_produk_id;

  -- Saat kuota mencapai 100%, semua PO yang menunggu ikut berstatus kuota_100
  if v_kuota_baru >= v_prod.target_kuota then
    update public.po_pesanan po
    set status_po = 'kuota_100'
    where po.produk_id = p_produk_id and po.status_po = 'menunggu_kuota';
  end if;

  insert into public.po_pesanan (
    kode_po, umkm_user_id, produk_id, jumlah_slot, harga_satuan,
    total_tagihan, nominal_dp, sisa_cod, status_pembayaran,
    referensi_simulasi_dp, status_po
  )
  values (
    v_kode, p_uid, p_produk_id, p_jumlah_slot, v_prod.harga_grosir,
    v_total, v_dp, v_cod, 'dp_lunas_simulasi',
    coalesce(p_referensi_dp, 'SIM-DP-' || lpad(nextval('public.po_kode_seq')::text, 6, '0')),
    case when v_kuota_baru >= v_prod.target_kuota then 'kuota_100' else 'menunggu_kuota' end
  )
  returning id into v_po_id;

  return query
  select
    v_po_id,
    v_kode,
    (v_prod.target_kuota - v_kuota_baru),
    v_kuota_baru,
    v_prod.target_kuota,
    v_total,
    v_dp,
    v_cod;
end;
$$;

revoke all on function public.buat_po_dp_internal(uuid, bigint, integer, text) from public, anon, authenticated;

-- 8c. Untuk UMKM yang sudah login (memakai sesi/JWT)
create or replace function public.proses_simulasi_dp_po(
  p_produk_id bigint,
  p_jumlah_slot integer,
  p_referensi_dp text default null
)
returns table (
  po_id bigint,
  kode_po text,
  sisa_slot integer,
  kuota_terkumpul integer,
  target_kuota integer,
  total_tagihan integer,
  nominal_dp integer,
  sisa_cod integer
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'Harus login terlebih dahulu';
  end if;
  if not public.cek_role_pengguna('umkm') then
    raise exception 'Hanya akun UMKM yang dapat melakukan simulasi DP';
  end if;
  return query select * from public.buat_po_dp_internal(v_uid, p_produk_id, p_jumlah_slot, p_referensi_dp);
end;
$$;

-- 8d. Untuk checkout pertama (akun baru dibuat server, belum login): HANYA service_role.
-- p_items contoh: [{"produk_id": 1, "jumlah_slot": 2}, {"produk_id": 4, "jumlah_slot": 1}]
-- Seluruh item diproses dalam satu transaksi (gagal satu = batal semua).
create or replace function public.proses_checkout_dp(
  p_user_id uuid,
  p_items jsonb
)
returns table (
  po_id bigint,
  kode_po text,
  sisa_slot integer,
  kuota_terkumpul integer,
  target_kuota integer,
  total_tagihan integer,
  nominal_dp integer,
  sisa_cod integer
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_item record;
begin
  if not exists (
    select 1 from public.profil_pengguna
    where user_id = p_user_id and role = 'umkm' and aktif = true
  ) then
    raise exception 'Akun UMKM tidak valid';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Keranjang kosong';
  end if;

  -- urut produk_id agar kunci baris konsisten (hindari deadlock)
  for v_item in
    select x.produk_id, sum(x.jumlah_slot)::integer as jumlah_slot
    from jsonb_to_recordset(p_items) as x(produk_id bigint, jumlah_slot integer)
    group by x.produk_id
    order by x.produk_id
  loop
    return query
      select * from public.buat_po_dp_internal(p_user_id, v_item.produk_id, v_item.jumlah_slot, null);
  end loop;
end;
$$;

revoke all on function public.proses_checkout_dp(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.proses_checkout_dp(uuid, jsonb) to service_role;

-- 8e. Pelunasan COD saat serah terima (hanya admin)
create or replace function public.lunasi_cod(p_po_id bigint)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_po record;
begin
  if not public.cek_role_pengguna('admin') then
    raise exception 'Hanya admin yang dapat mencatat pelunasan COD';
  end if;

  select * into v_po from public.po_pesanan where id = p_po_id for update;
  if not found then
    raise exception 'PO tidak ditemukan';
  end if;
  if v_po.status_po <> 'siap_serah_terima' then
    raise exception 'COD hanya dapat dilunasi saat status PO siap serah terima';
  end if;
  if v_po.status_pembayaran <> 'dp_lunas_simulasi' then
    raise exception 'PO ini sudah lunas atau dibatalkan';
  end if;

  update public.po_pesanan
  set status_pembayaran = 'lunas_cod', cod_dilunasi_at = now(), status_po = 'selesai'
  where id = p_po_id;
end;
$$;

-- 9. Data awal bahan baku & kemasan group-buying Kulakno (dilewati bila nama produk sudah ada)
-- Opsional: hapus produk contoh template lama SEBELUM menjalankan file ini:
--   delete from public.produk where kategori is null or kategori not in ('Bahan Pokok','Kemasan','Minyak & Lemak','Kopi & Minuman');
insert into public.produk (
  nama, harga, harga_grosir, satuan, target_kuota, kuota_terkumpul, dp_persen,
  deskripsi, foto_url, kategori, status_tayang, urutan
)
select * from (values
  ('Gula Pasir Curah 50 kg', 820000, 765000, 'karung', 40, 28, 30, 'Gula pasir konsumsi untuk kebutuhan kafe, warkop, dan katering. Harga grosir aktif saat kuota 100%.', '/produk/kopi.svg', 'Bahan Pokok', 'aktif', 1),
  ('Cup Plastik PP 16 oz + Tutup (1000 pcs)', 490000, 435000, 'pack besar', 50, 42, 30, 'Kemasan gelas plastik tebal untuk es kopi susu dan minuman kekinian, siap pakai untuk usaha kuliner.', '/produk/keripik.svg', 'Kemasan', 'aktif', 2),
  ('Minyak Goreng Kemasan Jerigen 18 L', 340000, 305000, 'jerigen', 30, 15, 30, 'Minyak goreng jernih untuk penggorengan rutin warung, resto, dan usaha camilan/katering.', '/produk/sambal.svg', 'Minyak & Lemak', 'aktif', 3),
  ('Biji Kopi Robusta Malang Blend 1 kg', 115000, 98000, 'kg', 60, 36, 30, 'Sangrai medium-dark yang pas untuk espresso based, kopi susu gula aren, maupun seduhan manual.', '/produk/nastar.svg', 'Kopi & Minuman', 'aktif', 4),
  ('Paper Bowl Kraft 650 ml + Tutup (500 pcs)', 460000, 410000, 'pack besar', 40, 20, 30, 'Kemasan bowl tahan panas dan minyak untuk rice bowl, mie, atau menu takeaway kuliner.', '/produk/tas.svg', 'Kemasan', 'aktif', 5),
  ('Tepung Terigu Protein Sedang 25 kg', 275000, 245000, 'sak', 35, 14, 30, 'Tepung serbaguna untuk adonan gorengan, roti, kue, dan aneka olahan tepung UMKM.', '/produk/batik.svg', 'Bahan Pokok', 'aktif', 6)
) as data_awal (
  nama, harga, harga_grosir, satuan, target_kuota, kuota_terkumpul, dp_persen,
  deskripsi, foto_url, kategori, status_tayang, urutan
)
where not exists (select 1 from public.produk p where p.nama = data_awal.nama);


-- US-08: Perketat trigger produk_batasi_supplier agar INSERT dari supplier menolak upaya memaksa status aktif/kuota_tercapai atau kuota_terkumpul <> 0
create or replace function public.produk_batasi_supplier()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null
     and public.cek_role_pengguna('supplier')
     and not public.cek_role_pengguna('admin') then
    if tg_op = 'INSERT' then
      if new.status_tayang in ('aktif', 'kuota_tercapai') then
        raise exception 'Supplier tidak boleh langsung menayangkan barang atau menetapkan kuota_tercapai';
      end if;
      if coalesce(new.kuota_terkumpul, 0) <> 0 then
        raise exception 'Supplier tidak boleh mengisi kuota terkumpul secara manual';
      end if;
      new.status_tayang := 'menunggu_izin';
      new.kuota_terkumpul := 0;
    elsif tg_op = 'UPDATE' then
      if new.status_tayang is distinct from old.status_tayang
         or new.kuota_terkumpul is distinct from old.kuota_terkumpul
         or new.dp_persen is distinct from old.dp_persen
         or new.supplier_id is distinct from old.supplier_id then
        raise exception 'Supplier tidak boleh mengubah status tayang, kuota terkumpul, DP, atau pemilik barang';
      end if;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_produk_batasi_supplier on public.produk;
create trigger trg_produk_batasi_supplier
  before insert or update on public.produk
  for each row execute function public.produk_batasi_supplier();


-- US-12: Kolom varian kemasan opsional pada produk (daftar dipisah koma)
alter table public.produk add column if not exists varian_kemasan text;


-- US-15: Kolom generated progres_kuota untuk pengurutan kuota terdekat 100% di query Supabase
alter table public.produk
  add column if not exists progres_kuota numeric
  generated always as (round(kuota_terkumpul * 100.0 / target_kuota, 2)) stored;


-- US-18: Tabel galeri banyak foto per produk + RLS
create table if not exists public.produk_foto (
  id bigint generated always as identity primary key,
  produk_id bigint not null references public.produk(id) on delete cascade,
  url text not null,
  urutan integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.produk_foto enable row level security;

drop policy if exists "produk_foto_publik_baca" on public.produk_foto;
drop policy if exists "produk_foto_supplier_kelola" on public.produk_foto;
drop policy if exists "produk_foto_admin_kelola" on public.produk_foto;

create policy "produk_foto_publik_baca" on public.produk_foto
  for select to anon, authenticated
  using (
    exists (
      select 1 from public.produk p
      where p.id = produk_foto.produk_id
        and p.status_tayang in ('aktif', 'kuota_tercapai')
    )
  );

create policy "produk_foto_supplier_kelola" on public.produk_foto
  for all to authenticated
  using (
    public.cek_role_pengguna('supplier')
    and exists (
      select 1
      from public.produk p
      join public.profil_supplier ps on ps.id = p.supplier_id
      where p.id = produk_foto.produk_id
        and ps.user_id = auth.uid()
        and ps.status_verifikasi = 'terverifikasi'
        and ps.izin_upload = true
    )
  )
  with check (
    public.cek_role_pengguna('supplier')
    and exists (
      select 1
      from public.produk p
      join public.profil_supplier ps on ps.id = p.supplier_id
      where p.id = produk_foto.produk_id
        and ps.user_id = auth.uid()
        and ps.status_verifikasi = 'terverifikasi'
        and ps.izin_upload = true
    )
  );

create policy "produk_foto_admin_kelola" on public.produk_foto
  for all to authenticated
  using (public.cek_role_pengguna('admin'))
  with check (public.cek_role_pengguna('admin'));


-- US-21: Index unik referensi_simulasi_dp pada po_pesanan & pastikan proses_checkout_dp memakai po_kode_seq
create unique index if not exists po_pesanan_referensi_dp_uidx
  on public.po_pesanan (referensi_simulasi_dp)
  where referensi_simulasi_dp is not null;


-- US-29: Bucket publik foto-produk (penulisan hanya via server service_role, tanpa policy tulis publik)
insert into storage.buckets (id, name, public)
values ('foto-produk', 'foto-produk', true)
on conflict (id) do nothing;


-- US-31: Tabel kategori, seed dari produk, RLS, dan fungsi ubah_nama_kategori
create table if not exists public.kategori (
  id bigint generated always as identity primary key,
  nama text not null unique,
  slug text not null unique,
  urutan integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.kategori enable row level security;

drop policy if exists "kategori_publik_baca" on public.kategori;
drop policy if exists "kategori_admin_kelola" on public.kategori;

create policy "kategori_publik_baca" on public.kategori
  for select to anon, authenticated
  using (true);

create policy "kategori_admin_kelola" on public.kategori
  for all to authenticated
  using (public.cek_role_pengguna('admin'))
  with check (public.cek_role_pengguna('admin'));

insert into public.kategori (nama, slug, urutan)
select distinct
  trim(p.kategori) as nama,
  trim(both '-' from regexp_replace(lower(trim(p.kategori)), '[^a-z0-9]+', '-', 'g')) as slug,
  0
from public.produk p
where p.kategori is not null and trim(p.kategori) <> ''
on conflict do nothing;

create or replace function public.ubah_nama_kategori(p_id bigint, p_nama text, p_slug text default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_nama_lama text;
  v_nama_baru text;
  v_slug_baru text;
begin
  if not public.cek_role_pengguna('admin') then
    raise exception 'Hanya admin yang dapat mengubah kategori';
  end if;

  v_nama_baru := trim(coalesce(p_nama, ''));
  if v_nama_baru = '' or char_length(v_nama_baru) > 40 then
    raise exception 'Nama kategori wajib 1 sampai 40 karakter';
  end if;

  select nama into v_nama_lama from public.kategori where id = p_id for update;
  if not found then
    raise exception 'Kategori tidak ditemukan';
  end if;

  if exists (
    select 1 from public.kategori
    where id <> p_id and lower(nama) = lower(v_nama_baru)
  ) then
    raise exception 'Nama kategori sudah ada';
  end if;

  v_slug_baru := coalesce(
    nullif(trim(p_slug), ''),
    trim(both '-' from regexp_replace(lower(v_nama_baru), '[^a-z0-9]+', '-', 'g'))
  );

  update public.kategori
  set nama = v_nama_baru, slug = v_slug_baru
  where id = p_id;

  update public.produk
  set kategori = v_nama_baru
  where kategori = v_nama_lama;
end;
$$;


-- US-38: Tabel ulasan & batas_kirim (rate limit hash tanpa IP mentah) + RLS
create table if not exists public.ulasan (
  id bigint generated always as identity primary key,
  produk_id bigint not null references public.produk(id) on delete cascade,
  nama text not null,
  rating integer not null check (rating >= 1 and rating <= 5),
  komentar text not null,
  terverifikasi_po boolean not null default false,
  tampil boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.ulasan enable row level security;

drop policy if exists "ulasan_publik_baca" on public.ulasan;
drop policy if exists "ulasan_admin_kelola" on public.ulasan;

create policy "ulasan_publik_baca" on public.ulasan
  for select to anon, authenticated
  using (
    tampil = true
    and exists (
      select 1 from public.produk p
      where p.id = ulasan.produk_id
        and p.status_tayang in ('aktif', 'kuota_tercapai')
    )
  );

create policy "ulasan_admin_kelola" on public.ulasan
  for all to authenticated
  using (public.cek_role_pengguna('admin'))
  with check (public.cek_role_pengguna('admin'));

create table if not exists public.batas_kirim (
  id bigint generated always as identity primary key,
  kunci text not null,
  jenis text not null,
  dibuat timestamptz not null default now()
);

alter table public.batas_kirim enable row level security;


-- US-40: Tabel klik_wa tanpa data pribadi (hanya produk_id dan waktu)
create table if not exists public.klik_wa (
  id bigint generated always as identity primary key,
  produk_id bigint not null references public.produk(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.klik_wa enable row level security;


-- US-41: Fungsi top_klik_wa hanya dapat dipanggil oleh admin
create or replace function public.top_klik_wa(p_limit integer default 5)
returns table (
  produk_id bigint,
  nama text,
  total_klik bigint
)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_limit integer := greatest(1, least(coalesce(p_limit, 5), 50));
begin
  if not public.cek_role_pengguna('admin') then
    raise exception 'Akses ditolak: hanya admin';
  end if;

  return query
  select
    k.produk_id,
    p.nama,
    count(k.id)::bigint as total_klik
  from public.klik_wa k
  join public.produk p on p.id = k.produk_id
  group by k.produk_id, p.nama
  order by total_klik desc, k.produk_id asc
  limit v_limit;
end;
$$;

revoke all on function public.top_klik_wa(integer) from public;
grant execute on function public.top_klik_wa(integer) to authenticated;


-- US-42: Tabel banner promo di beranda
create table if not exists public.banner (
  id bigint generated always as identity primary key,
  judul text not null,
  teks text,
  gambar_url text,
  tautan text,
  aktif boolean not null default true,
  urutan integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.banner enable row level security;

drop policy if exists "banner_publik_baca" on public.banner;
drop policy if exists "banner_admin_kelola" on public.banner;

create policy "banner_publik_baca" on public.banner
  for select to anon, authenticated
  using (aktif = true);

create policy "banner_admin_kelola" on public.banner
  for all to authenticated
  using (public.cek_role_pengguna('admin'))
  with check (public.cek_role_pengguna('admin'));


-- US-43: Tabel pengaturan_toko satu baris (id = 1)
create table if not exists public.pengaturan_toko (
  id integer primary key check (id = 1),
  nama text not null,
  no_wa text not null,
  jam_operasional text not null,
  alamat text not null,
  updated_at timestamptz not null default now()
);

alter table public.pengaturan_toko enable row level security;

drop policy if exists "pengaturan_publik_baca" on public.pengaturan_toko;
drop policy if exists "pengaturan_admin_kelola" on public.pengaturan_toko;

create policy "pengaturan_publik_baca" on public.pengaturan_toko
  for select to anon, authenticated
  using (true);

create policy "pengaturan_admin_kelola" on public.pengaturan_toko
  for all to authenticated
  using (public.cek_role_pengguna('admin'))
  with check (public.cek_role_pengguna('admin'));

insert into public.pengaturan_toko (id, nama, no_wa, jam_operasional, alamat)
values (
  1,
  'Kulakno',
  '6289524598915',
  'Setiap hari, 08.00–20.00',
  'Jl.Karangploso No.115 Kabupaten Malang Jawa Timur'
)
on conflict (id) do nothing;
