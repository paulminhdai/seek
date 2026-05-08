#!/usr/bin/env node

/**
 * normalize-statuses.mjs — Map non-canonical statuses to the labels in templates/states.yml.
 *
 * Behavior:
 *   - Strips Markdown bold (`**`) from the Status and Score columns.
 *   - Strips trailing dates from the Status column.
 *   - Replaces alias values with the canonical label.
 *   - Writes a backup at data/applications.md.bak before overwriting.
 *
 * Run:
 *   npm run normalize -- [--dry-run]
 */

import { readFileSync, writeFileSync, copyFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = join(__dirname, '..');

const APPS_FILE = join(PROJECT_ROOT, 'data', 'applications.md');
const STATES_FILE = join(PROJECT_ROOT, 'templates', 'states.yml');
const DRY_RUN = process.argv.includes('--dry-run');

if (!existsSync(APPS_FILE)) {
  console.log('No data/applications.md found. Nothing to normalize.');
  process.exit(0);
}

// Parse states.yml minimally.
function loadStates() {
  if (!existsSync(STATES_FILE)) return [];
  const content = readFileSync(STATES_FILE, 'utf-8');
  const states = [];
  // Very small parser: split by `- id:` blocks (allowing leading whitespace).
  const blocks = content.split(/\n\s*-\s+id:\s*/);
  for (let i = 1; i < blocks.length; i++) {
    const block = blocks[i];
    const idMatch = block.match(/^(\S+)/);
    const labelMatch = block.match(/\n\s*label:\s*(\S.*?)\s*\n/);
    const aliasesMatch = block.match(/\n\s*aliases:\s*\[([^\]]*)\]/);
    if (!idMatch || !labelMatch) continue;
    const aliases = aliasesMatch
      ? aliasesMatch[1].split(',').map((s) => s.trim().replace(/^['"]|['"]$/g, '')).filter(Boolean)
      : [];
    states.push({ id: idMatch[1], label: labelMatch[1].trim(), aliases });
  }
  return states;
}

const states = loadStates();
if (states.length === 0) {
  console.error('Could not parse templates/states.yml. Aborting.');
  process.exit(1);
}

// Build a lookup map: lowercase alias → canonical label.
const aliasMap = new Map();
for (const s of states) {
  aliasMap.set(s.label.toLowerCase(), s.label);
  aliasMap.set(s.id.toLowerCase(), s.label);
  for (const a of s.aliases) aliasMap.set(a.toLowerCase(), s.label);
}

function normalize(rawStatus) {
  let s = rawStatus.replace(/\*\*/g, '').trim();
  s = s.replace(/\s+\d{4}-\d{2}-\d{2}.*$/, '').trim(); // strip trailing date
  const lower = s.toLowerCase();
  if (aliasMap.has(lower)) return { status: aliasMap.get(lower) };
  if (s === '' || s === '-' || s === '—') return { status: 'Discarded' };
  return { status: null, unknown: true, original: rawStatus };
}

const content = readFileSync(APPS_FILE, 'utf-8');
const lines = content.split('\n');

let changed = 0;
const unknowns = [];

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  if (!line.startsWith('|')) continue;
  const parts = line.split('|').map((s) => s.trim());
  if (parts.length < 10) continue;
  if (parts[1] === '#' || /^-+$/.test(parts[1])) continue;
  const num = parseInt(parts[1], 10);
  if (isNaN(num)) continue;

  const raw = parts[6];
  const result = normalize(raw);

  if (result.unknown) {
    unknowns.push({ num, raw, line: i + 1 });
    continue;
  }

  // Strip bold from the score column too.
  const cleanScore = parts[5].replace(/\*\*/g, '');

  if (result.status === raw && cleanScore === parts[5]) continue;

  parts[6] = result.status;
  parts[5] = cleanScore;

  // Reconstruct the line preserving original spacing pattern.
  const newLine = '| ' + parts.slice(1, -1).join(' | ') + ' |';
  lines[i] = newLine;
  changed++;
  console.log(`#${num}: "${raw}" → "${result.status}"`);
}

if (unknowns.length > 0) {
  console.log(`\nUnknown statuses (${unknowns.length}) — please fix manually or extend templates/states.yml:`);
  for (const u of unknowns) {
    console.log(`  #${u.num} (line ${u.line}): "${u.raw}"`);
  }
}

console.log(`\n${changed} statuses normalized.`);

if (!DRY_RUN && changed > 0) {
  copyFileSync(APPS_FILE, APPS_FILE + '.bak');
  writeFileSync(APPS_FILE, lines.join('\n'));
  console.log(`Wrote ${APPS_FILE} (backup: ${APPS_FILE}.bak)`);
} else if (DRY_RUN) {
  console.log('(dry-run — no changes written)');
} else {
  console.log('No changes needed.');
}
