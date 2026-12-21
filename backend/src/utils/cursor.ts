import { parseId } from "./parseId.js";

export interface Cursor {
  createdAt: string;
  id: number;
}

type Result = { valid: true; cursor: Cursor | null; limit: number } | { valid: false; error: string };

const MAX_LIMIT = 100;

const parseNumberParam = (param: unknown, defaultValue: number): number | null => {
  if (param === undefined) {
    return defaultValue;
  }

  const num = Number(param);
  if (!Number.isSafeInteger(num) || num < 1) {
    return null;
  }

  return num;
};

export const parseCursorParams = (query: { cursor?: unknown; limit?: unknown }): Result => {
  const { cursor: cursorParam, limit: limitParam } = query;
  let cursor = null;

  if (cursorParam) {
    cursor = decodeCursor(cursorParam);

    if (cursor === null) {
      return { valid: false, error: "Invalid cursor" };
    }
  }

  const limit = parseNumberParam(limitParam, 10);

  if (limit === null) {
    return { valid: false, error: "Invalid pagination parameter" };
  }

  if (limit > MAX_LIMIT) {
    return { valid: false, error: `Limit query parameter cannot exceed ${MAX_LIMIT}` };
  }

  return { valid: true, cursor, limit };
};

export const encodeCursor = (cursor: Cursor): string => {
  return Buffer.from(JSON.stringify(cursor)).toString("base64url");
};

export const decodeCursor = (raw: unknown): Cursor | null => {
  if (typeof raw !== "string") {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(raw, "base64url").toString("utf-8"));
    if (
      typeof parsed.createdAt !== "string" ||
      Number.isNaN(Date.parse(parsed.createdAt)) ||
      parseId(parsed.id) === null
    ) {
      return null;
    }

    return { createdAt: parsed.createdAt, id: parsed.id };
  } catch (error) {
    return null;
  }
};
