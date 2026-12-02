import type { SheetData } from 'read-excel-file/browser';

export function sheetToRecords([header = [], ...rows]: SheetData) {
    const width = rows.reduce((max, row) => Math.max(max, row.length), header.length);
    const used = new Set<string>();
    const keys = Array.from({ length: width }, (_, index) => {
        const base = String(header[index] ?? '').trim() || `Columna ${index + 1}`;
        let key = base;
        for (let suffix = 2; used.has(key); suffix++) key = `${base}_${suffix}`;
        used.add(key);
        return key;
    });

    return rows
        .filter((row) => row.some((cell) => cell != null))
        .map((row) => Object.fromEntries(keys.map((key, i) => [key, row[i] ?? null])));
}
