function amankanSelCsv(nilai) {
  let teks = String(nilai ?? "");
  if (/^[=+\-@\t\r]/.test(teks)) {
    teks = `'${teks}`;
  }
  if (/[",\r\n]/.test(teks)) {
    teks = `"${teks.replace(/"/g, '""')}"`;
  }
  return teks;
}

export function buatCsv(headers, rows) {
  const barisHeader = headers.map(amankanSelCsv).join(",");
  const barisData = rows.map((row) => row.map(amankanSelCsv).join(","));
  return `\uFEFF${[barisHeader, ...barisData].join("\r\n")}`;
}
