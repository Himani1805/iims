function escapeCell(value) {
  const raw = value == null ? "" : String(value);
  if (/[",\n\r]/.test(raw)) {
    return `"${raw.replace(/"/g, '""')}"`;
  }
  return raw;
}

export function rowsToCsv(headers, rows) {
  const lines = [
    headers.map(escapeCell).join(","),
    ...rows.map((row) => headers.map((h) => escapeCell(row[h])).join(",")),
  ];
  return `${lines.join("\n")}\n`;
}

export function downloadCsv(filename, headers, rows) {
  const csv = rowsToCsv(headers, rows);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function recordsToCsvRows(records = []) {
  const skip = new Set(["canEdit", "canDelete"]);
  const keySet = new Set();
  records.forEach((r) => {
    Object.keys(r || {}).forEach((k) => {
      if (!skip.has(k)) keySet.add(k);
    });
  });
  const preferred = ["id", "moduleKey", "createdAt", "updatedAt", "createdBy"];
  const headers = [
    ...preferred.filter((k) => keySet.has(k)),
    ...[...keySet].filter((k) => !preferred.includes(k)).sort(),
  ];
  const rows = records.map((r) => {
    const out = {};
    headers.forEach((h) => {
      const v = r[h];
      out[h] = v instanceof Date ? v.toISOString() : v;
    });
    return out;
  });
  return { headers, rows };
}
