export function normalisasiAngkaBulat(nilai) {
  const teks = String(nilai ?? "")
    .trim()
    .replace(/\./g, "")
    .replace(/,/g, "")
    .replace(/\s+/g, "");
  if (!/^-?\d+$/.test(teks)) return NaN;
  return Number.parseInt(teks, 10);
}

export function validasiUrlAman(nilai, { wajib = false, defaultValue = "" } = {}) {
  const teks = String(nilai ?? "").trim();
  if (!teks) {
    return wajib ? { ok: false, url: null } : { ok: true, url: defaultValue };
  }
  if (teks.startsWith("/") && !teks.startsWith("//")) {
    return { ok: true, url: teks };
  }
  if (/^https?:\/\//i.test(teks)) {
    return { ok: true, url: teks };
  }
  return { ok: false, url: null };
}

export function validasiProduk(input, opsi = {}) {
  const kuotaTerkumpul = Math.max(0, Number(opsi.kuotaTerkumpul ?? 0));
  const ambil = (kunci, cadangan = "") =>
    typeof input?.get === "function"
      ? String(input.get(kunci) ?? cadangan).trim()
      : String(input?.[kunci] ?? cadangan).trim();

  const values = {
    nama: ambil("nama"),
    kategori: ambil("kategori"),
    satuan: ambil("satuan"),
    harga: ambil("harga"),
    harga_grosir: ambil("harga_grosir"),
    target_kuota: ambil("target_kuota"),
    dp_persen: ambil("dp_persen", "30") || "30",
    foto_url: ambil("foto_url"),
    deskripsi: ambil("deskripsi"),
  };

  const errors = {};

  if (!values.nama) {
    errors.nama = "Nama barang wajib diisi.";
  } else if (values.nama.length > 120) {
    errors.nama = "Nama barang maksimal 120 karakter.";
  }

  if (!values.kategori) {
    errors.kategori = "Kategori wajib diisi.";
  } else if (values.kategori.length > 40) {
    errors.kategori = "Kategori maksimal 40 karakter.";
  }

  if (!values.satuan) {
    errors.satuan = "Satuan wajib diisi.";
  } else if (values.satuan.length > 40) {
    errors.satuan = "Satuan maksimal 40 karakter.";
  }

  const harga = normalisasiAngkaBulat(values.harga);
  const hargaGrosir = normalisasiAngkaBulat(values.harga_grosir);
  const targetKuota = normalisasiAngkaBulat(values.target_kuota);
  const dpPersen = normalisasiAngkaBulat(values.dp_persen);

  if (!Number.isFinite(harga) || harga <= 0) {
    errors.harga = "Harga normal harus berupa angka bulat positif.";
  }
  if (!Number.isFinite(hargaGrosir) || hargaGrosir <= 0) {
    errors.harga_grosir = "Harga grosir harus berupa angka bulat positif.";
  } else if (Number.isFinite(harga) && hargaGrosir > harga) {
    errors.harga_grosir = "Harga grosir tidak boleh lebih mahal dari harga normal.";
  }

  if (!Number.isFinite(targetKuota) || targetKuota <= 0) {
    errors.target_kuota = "Target kuota 100% harus lebih dari 0.";
  } else if (targetKuota < kuotaTerkumpul) {
    errors.target_kuota = `Target kuota tidak boleh lebih kecil dari kuota terkumpul (${kuotaTerkumpul} slot sudah dikunci DP).`;
  }

  if (!Number.isFinite(dpPersen) || dpPersen < 0 || dpPersen > 100) {
    errors.dp_persen = "Persentase DP harus antara 0 sampai 100.";
  }

  const cekFoto = validasiUrlAman(values.foto_url, { defaultValue: "/produk/kopi.svg" });
  if (!cekFoto.ok) {
    errors.foto_url = "Link foto harus berupa URL https:// atau path internal yang diawali /.";
  }

  return {
    ok: Object.keys(errors).length === 0,
    values,
    errors,
    parsed: {
      nama: values.nama,
      kategori: values.kategori,
      satuan: values.satuan,
      harga,
      harga_grosir: hargaGrosir,
      target_kuota: targetKuota,
      dp_persen: opsi.bolehUbahDp ? dpPersen : 30,
      foto_url: cekFoto.url || "/produk/kopi.svg",
      deskripsi: values.deskripsi,
    },
  };
}

export function validasiKategori(namaRaw) {
  const nama = String(namaRaw ?? "").trim();
  if (!nama) return { ok: false, nama: "", error: "Nama kategori wajib diisi." };
  if (nama.length > 40) return { ok: false, nama, error: "Nama kategori maksimal 40 karakter." };
  return { ok: true, nama, error: null };
}

export function validasiVarian(input) {
  const ambil = (kunci) =>
    typeof input?.get === "function"
      ? String(input.get(kunci) ?? "").trim()
      : String(input?.[kunci] ?? "").trim();

  const values = {
    nama_varian: ambil("nama_varian"),
    harga_grosir: ambil("harga_grosir"),
    harga_normal: ambil("harga_normal"),
  };
  const errors = {};

  if (!values.nama_varian) {
    errors.nama_varian = "Nama varian wajib diisi.";
  } else if (values.nama_varian.length > 80) {
    errors.nama_varian = "Nama varian maksimal 80 karakter.";
  }

  const hargaGrosir = normalisasiAngkaBulat(values.harga_grosir);
  if (!Number.isFinite(hargaGrosir) || hargaGrosir <= 0) {
    errors.harga_grosir = "Harga grosir varian harus angka bulat positif.";
  }

  let hargaNormal = null;
  if (values.harga_normal) {
    hargaNormal = normalisasiAngkaBulat(values.harga_normal);
    if (!Number.isFinite(hargaNormal) || hargaNormal <= 0) {
      errors.harga_normal = "Harga normal varian harus angka bulat positif.";
    } else if (Number.isFinite(hargaGrosir) && hargaGrosir > hargaNormal) {
      errors.harga_grosir = "Harga grosir varian tidak boleh melebihi harga normal.";
    }
  }

  return {
    ok: Object.keys(errors).length === 0,
    values,
    errors,
    parsed: {
      nama_varian: values.nama_varian,
      harga_grosir: hargaGrosir,
      harga_normal: hargaNormal,
    },
  };
}

export function normalisasiNoWa(noWaRaw) {
  let digits = String(noWaRaw ?? "").replace(/\D/g, "");
  if (digits.startsWith("0")) {
    digits = `62${digits.slice(1)}`;
  } else if (digits.startsWith("8")) {
    digits = `62${digits}`;
  }
  return digits;
}

export function validasiPengaturan(input) {
  const ambil = (kunci) =>
    typeof input?.get === "function"
      ? String(input.get(kunci) ?? "").trim()
      : String(input?.[kunci] ?? "").trim();

  const values = {
    nama: ambil("nama"),
    no_wa: ambil("no_wa"),
    jam_operasional: ambil("jam_operasional"),
    alamat: ambil("alamat"),
  };
  const errors = {};

  if (!values.nama || values.nama.length > 80) {
    errors.nama = "Nama toko wajib diisi (maksimal 80 karakter).";
  }

  const waNormal = normalisasiNoWa(values.no_wa);
  if (!/^62\d{8,13}$/.test(waNormal)) {
    errors.no_wa = "Nomor WhatsApp harus diawali 62 dan memiliki 10–15 digit angka.";
  }

  if (!values.jam_operasional || values.jam_operasional.length > 100) {
    errors.jam_operasional = "Jam operasional wajib diisi.";
  }
  if (!values.alamat || values.alamat.length > 250) {
    errors.alamat = "Alamat wajib diisi.";
  }

  return {
    ok: Object.keys(errors).length === 0,
    values,
    errors,
    parsed: {
      nama: values.nama,
      no_wa: waNormal,
      jam_operasional: values.jam_operasional,
      alamat: values.alamat,
    },
  };
}

export function validasiBanner(input) {
  const ambil = (kunci) =>
    typeof input?.get === "function"
      ? String(input.get(kunci) ?? "").trim()
      : String(input?.[kunci] ?? "").trim();

  const values = {
    judul: ambil("judul"),
    teks: ambil("teks"),
    gambar_url: ambil("gambar_url"),
    tautan: ambil("tautan"),
  };
  const errors = {};

  if (!values.judul || values.judul.length > 120) {
    errors.judul = "Judul banner wajib diisi (maksimal 120 karakter).";
  }
  if (values.teks.length > 300) {
    errors.teks = "Teks banner maksimal 300 karakter.";
  }

  const cekGambar = validasiUrlAman(values.gambar_url, { defaultValue: "" });
  if (!cekGambar.ok) {
    errors.gambar_url = "Link gambar harus diawali https:// atau /.";
  }

  const cekTautan = validasiUrlAman(values.tautan, { defaultValue: "" });
  if (!cekTautan.ok) {
    errors.tautan = "Tautan banner hanya boleh memakai https:// atau path internal /.";
  }

  return {
    ok: Object.keys(errors).length === 0,
    values,
    errors,
    parsed: {
      judul: values.judul,
      teks: values.teks,
      gambar_url: cekGambar.url || "",
      tautan: cekTautan.url || "",
    },
  };
}
