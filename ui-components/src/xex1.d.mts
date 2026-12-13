export function decodeXEX1(bytes: Uint8Array): {
    v: number;
    channel: string;
    seq: number;
    values: Record<string, unknown>;
    images: Array<{ key: string; preview?: { w: number; h: number; enc: string; data: Uint8Array } }>;
} | null;
export function restoreNonFinite(value: unknown): unknown;
