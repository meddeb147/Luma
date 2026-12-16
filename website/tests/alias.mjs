// Resolve the "@/..." import alias (jsconfig) and extension-less imports for node --test.
import { pathToFileURL, fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export async function resolve(spec, ctx, next) {
  let s = spec;
  if (s.startsWith('@/')) s = pathToFileURL(path.join(ROOT, s.slice(2))).href;
  if ((s.startsWith('file:') || s.startsWith('.')) && !path.extname(s)) {
    const base = s.startsWith('file:') ? fileURLToPath(s) : path.resolve(path.dirname(fileURLToPath(ctx.parentURL)), s);
    if (fs.existsSync(base + '.js')) s = pathToFileURL(base + '.js').href;
  }
  if (s === 'next/cache' || s === 'next/headers') s = s + '.js';
  return next(s, ctx);
}
