/**
 * Minimal CSV parser — handles quoted fields, escaped quotes, CRLF/LF.
 */
export function parseCsv(text) {
  const rows = [];
  const lines = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  let i = 0;
  let headers = null;

  while (i < lines.length) {
    const row = [];
    while (i < lines.length && lines[i] !== '\n') {
      let field = '';
      if (lines[i] === '"') {
        i++; // skip opening quote
        while (i < lines.length) {
          if (lines[i] === '"' && lines[i + 1] === '"') {
            field += '"';
            i += 2;
          } else if (lines[i] === '"') {
            i++; // skip closing quote
            break;
          } else {
            field += lines[i++];
          }
        }
      } else {
        while (i < lines.length && lines[i] !== ',' && lines[i] !== '\n') {
          field += lines[i++];
        }
      }
      row.push(field);
      if (lines[i] === ',') i++; // skip comma
    }
    if (lines[i] === '\n') i++; // skip newline

    if (row.length === 0 || (row.length === 1 && row[0] === '')) continue;

    if (!headers) {
      headers = row;
    } else {
      const obj = {};
      headers.forEach((h, idx) => {
        obj[h.trim()] = row[idx] ?? '';
      });
      rows.push(obj);
    }
  }

  return rows;
}

/**
 * Serialize an array of objects to CSV string.
 * @param {string[]} headers - Column names
 * @param {object[]} rows
 */
export function serializeCsv(headers, rows) {
  const escape = (val) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const lines = [
    headers.map(escape).join(','),
    ...rows.map((row) => headers.map((h) => escape(row[h])).join(',')),
  ];

  return lines.join('\n');
}
