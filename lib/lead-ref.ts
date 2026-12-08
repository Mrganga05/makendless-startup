/* A short reference for every request, e.g. MK-2412-0831: year+month it came in, then 4 digits from its id.
   The same function runs on the server (sent back to the form) and in /admin, so both show the same number. */
export function leadRef(id: string, at?: string | Date) {
  const d = at ? new Date(at) : new Date();
  const yymm = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}`;
  const n = parseInt(String(id).replace(/[^0-9a-f]/gi, "").slice(0, 8) || "0", 16) % 10000;
  return `MK-${yymm}-${String(n).padStart(4, "0")}`;
}

/** "rahul kumar" -> "Rahul"; anything that doesn't look like a first name (numbers, symbols, "test") -> "". */
export function politeFirst(full: string) {
  const f = String(full || "").trim().split(/\s+/)[0] || "";
  if (!/^[\p{L}][\p{L}'’.-]{1,23}$/u.test(f) || /^(test|testing|asdf|qwerty|abc|xyz|na|none|null|user|name)$/i.test(f)) return "";
  return f.charAt(0).toLocaleUpperCase() + f.slice(1).toLocaleLowerCase();
}
