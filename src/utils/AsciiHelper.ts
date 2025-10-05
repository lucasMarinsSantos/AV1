export const SEP = '|';

export function escapeField(value: string): string {
    return value
        .replace(/\\/g, '\\\\')
        .replace(/\|/g, '\\|')
        .replace(/\r?\n/g, ' ');
}

export function unescapeField(value: string): string {
    let out = '';
    let esc = false;
    for (const ch of value) {
        if (esc) {
            out += ch;
            esc = false;
            continue;
        }
        if (ch === '\\') {
            esc = true;
            continue;
        }
        out += ch;
    }
    return out;
}

export function joinRecord(fields: (string | number | boolean | null | undefined)[]): string {
    return fields.map(f => escapeField(String(f ?? ''))).join(SEP);
}

export function splitRecord(line: string): string[] {
    const out: string[] = [];
    let cur = '';
    let esc = false;
    for (const ch of line) {
        if (esc) {
            cur += ch;
            esc = false;
            continue;
        }
        if (ch === '\\') {
            esc = true;
            continue;
        }
        if (ch === SEP) {
            out.push(unescapeField(cur));
            cur = '';
            continue;
        }
        cur += ch;
    }
    out.push(unescapeField(cur));
    return out;
}
