export function parseCsvRecords(csvText: string, strict = false): Array<Record<string, string>> {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const ch = csvText[i]!;
    const next = csvText[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        currentField += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        currentField += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      currentRow.push(currentField);
      currentField = '';
    } else if (ch === '\r' && next === '\n') {
      currentRow.push(currentField);
      rows.push(currentRow);
      currentRow = [];
      currentField = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      currentRow.push(currentField);
      rows.push(currentRow);
      currentRow = [];
      currentField = '';
    } else {
      currentField += ch;
    }
  }

  if (strict && inQuotes) throw new Error('Unclosed CSV quote.');
  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField);
    rows.push(currentRow);
  }

  const nonEmptyRows = rows.filter((r) => r.some((cell) => cell.trim().length > 0));
  if (nonEmptyRows.length < 2) return [];

  const headers = nonEmptyRows[0]!.map((h) => h.trim());
  if (strict && new Set(headers).size !== headers.length) throw new Error('Duplicate CSV column.');
  const out: Array<Record<string, string>> = [];
  for (let i = 1; i < nonEmptyRows.length; i++) {
    const record: Record<string, string> = Object.create(null);
    const values = nonEmptyRows[i]!;
    if (strict && values.length !== headers.length) throw new Error('Check columns on CSV row ' + (i + 1) + '.');
    headers.forEach((h, idx) => {
      if (h) record[h] = (values[idx] ?? '').trim();
    });
    out.push(record);
  }
  return out;
}
