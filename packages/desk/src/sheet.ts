export type Item = { id: string; name: string };

// Strict comma-separated input. A quoted field may contain commas and newlines.
function parse(text: string) {
  if (typeof text !== "string" || text.length > 500_000) throw Error("Use a CSV under 500,000 characters.");
  const rows: { cells: string[]; line: number }[] = [];
  let line = 1, start = 1, explicit = false;
  let row: string[] = [], field = "", quoted = false, closed = false;
  const csv = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  for (let i = 0; i <= csv.length; i++) {
    const ch = csv[i] ?? "\n";
    if (ch === "\n") line++;
    if (quoted) {
      if (ch !== '"') field += ch;
      else if (csv[i + 1] === '"') { field += '"'; i++; }
      else { quoted = false; closed = true; }
    } else if (ch === "," || ch === "\n") {
      row.push(field.trim());
      if (row.length > 100) throw Error("Use at most 100 columns.");
      field = "";
      closed = false;
      if (ch === "\n") {
        if (explicit || row.length !== 1 || row[0]) rows.push({ cells: row, line: start });
        start = line;
        explicit = false;
        row = [];
      }
    } else if (closed && /[ \t]/.test(ch)) {
      continue;
    } else if (closed || (ch === '"' && field.trim())) {
      throw Error("Check the quotes in row " + start + ".");
    } else if (ch === '"') {
      explicit = quoted = true;
      field = "";
    }
    else field += ch;
  }
  if (quoted) throw Error("Close the quoted field in row " + start + ".");
  const headers = rows.shift()?.cells;
  if (!headers || headers.length < 2 || !rows.length || rows.length > 2000) {
    throw Error("Use a header, at least two columns and 1–2,000 item rows.");
  }
  return { headers, rows };
}

// A small nearest-neighbor classifier over header bigrams. Never send cells to a model.
const examples = {
  id: ["id", "barcode", "asset tag", "serial number", "code", "código", "inventory number"],
  name: ["item", "name", "equipment", "description", "title", "artículo", "nombre"]
};

function grams(header: string) {
  const h = " " + header.toLowerCase().normalize("NFKC").slice(0, 100) + " ";
  return new Set(Array.from(h.slice(1), (_, i) => h.slice(i, i + 2)));
}

function nearest(headers: string[], labels: string[], skip = -1) {
  let best = -1, score = -1;
  headers.forEach((header, i) => {
    if (i === skip) return;
    const a = grams(header);
    for (const label of labels) {
      const b = grams(label);
      const match = 2 * [...a].filter(x => b.has(x)).length / (a.size + b.size);
      if (match > score) { best = i; score = match; }
    }
  });
  return { column: score >= 0.55 ? best : -1, score };
}

export function infer(csv: string) {
  const { headers } = parse(csv);
  const id = nearest(headers, examples.id);
  const name = nearest(headers, examples.name, id.column);
  return { headers, id: id.column, name: name.column, similarity: [id.score, name.score] };
}

export function preview(csv: string, id: number, name: number): Item[] {
  const { headers, rows } = parse(csv);
  if (id === name || ![id, name].every(n => Number.isInteger(n) && n >= 0 && n < headers.length)) {
    throw Error("Choose different columns for item number and name.");
  }
  const seen = new Map<string, number>();
  return rows.map(({ cells: row, line }) => {
    const number = row[id], label = row[name];
    if (row.length !== headers.length || !number || !label || number.length > 80 ||
        label.length > 160 || /[\0\r\n]/.test(number) || label.includes("\0")) {
      throw Error(`Row ${line} needs the same columns and a short item number and name.`);
    }
    const key = number.normalize("NFKC").toLowerCase();
    if (seen.has(key)) {
      throw Error(`Row ${line} repeats the number in row ${seen.get(key)}. Try Barcode or give each copy a unique ID.`);
    }
    seen.set(key, line);
    return { id: number, name: label };
  });
}
