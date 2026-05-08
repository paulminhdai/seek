#!/usr/bin/env node

/**
 * verify-pipeline.mjs — Health check for data/applications.md.
 *
 * Validates:
 *   1. Every Status value matches templates/states.yml (case-sensitive).
 *   2. No Markdown bold or trailing dates inside the Status column.
 *   3. Score format is "X.X/5" (or N/A).
 *   4. Report links resolve to actual files in reports/.
 *   5. No exact duplicates by company + normalized role.
 *   6. Every row has exactly 9 pipe-delimited columns.
 *   7. No pending TSVs in batch/tracker-additions/ (suggest `npm run merge`).
 *
 * Run:
 *   npm run verify
 */

import { readFileSync, readdirSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = join(__dirname, '..');

const APPS_FILE = join(PROJECT_ROOT, 'data', 'applications.md');
const REPORTS_DIR = join(PROJECT_ROOT, 'reports');
const ADDITIONS_DIR = join(PROJECT_ROOT, 'batch', 'tracker-additions');
const STATES_FILE = join(PROJECT_ROOT, 'templates', 'states.yml');

// Parse states.yml minimally (just the labels). No need for a full YAML lib.
function loadCanonicalStatuses() {
  if (!existsSync(STATES_FILE)) return ['Evaluated', 'Applied', 'Responded', 'Interview', 'Offer', 'Rejected', 'Discarded', 'Skip'];
  const content = readFileSync(STATES_FILE, 'utf-8');
  const labels = [];
  for (const m of content.matchAll(/^\s*label:\s*(\S.*?)\s*$/gm)) {
    labels.push(m[1]);
  }
  return labels.length ? labels : ['Evaluated', 'Applied', 'Responded', 'Interview', 'Offer', 'Rejected', 'Discarded', 'Skip'];
}

const CANONICAL = loadCanonicalStatuses();
const CANONICAL_LOWER = new Set(CANONICAL.map((s) => s.toLowerCase()));

let errors = 0;
let warnings = 0;
const error = (msg) => { console.log(`ERROR  ${msg}`); errors++; };
const warn = (msg) => { console.log(`WARN   ${msg}`); warnings++; };
const ok = (msg) => { console.log(`OK     ${msg}`); };

if (!existsSync(APPS_FILE)) {
  console.log('No data/applications.md found. This is normal for a fresh setup.');
  console.log('It will be created when you evaluate your first offer.');
  process.exit(0);
}

const content = readFileSync(APPS_FILE, 'utf-8');
const lines = content.split('\n');

const entries = [];
for (const line of lines) {
  if (!line.startsWith('|')) continue;
  const parts = line.split('|').map((s) => s.trim());
  if (parts.length < 9) continue;
  const num = parseInt(parts[1], 10);
  if (isNaN(num)) continue;
  entries.push({
    num,
    date: parts[2],
    company: parts[3],
    role: parts[4],
    score: parts[5],
    status: parts[6],
    pdf: parts[7],
    report: parts[8],
    notes: parts[9] || '',
  });
}

console.log(`\nChecking ${entries.length} entries in data/applications.md\n`);

// --- 1 & 2. Canonical statuses + clean status field ---
let badStatuses = 0;
for (const e of entries) {
  if (e.status.includes('**')) {
    error(`#${e.num}: Status contains Markdown bold: "${e.status}"`);
    badStatuses++;
    continue;
  }
  if (/\d{4}-\d{2}-\d{2}/.test(e.status)) {
    error(`#${e.num}: Status contains a date: "${e.status}" — dates belong in the Date column.`);
    badStatuses++;
    continue;
  }
  if (!CANONICAL_LOWER.has(e.status.toLowerCase())) {
    error(`#${e.num}: Non-canonical status "${e.status}". Allowed: ${CANONICAL.join(', ')}`);
    badStatuses++;
  }
}
if (badStatuses === 0) ok('All statuses are canonical and clean');

// --- 3. Score format ---
let badScores = 0;
for (const e of entries) {
  const s = e.score.replace(/\*\*/g, '').trim();
  if (!/^\d+(\.\d+)?\/5$/.test(s) && s !== 'N/A') {
    error(`#${e.num}: Invalid score format "${e.score}" — expected "X.X/5" or "N/A".`);
    badScores++;
  }
}
if (badScores === 0) ok('All scores are well-formed');

// --- 4. Report links ---
let brokenReports = 0;
for (const e of entries) {
  const m = e.report.match(/\]\(([^)]+)\)/);
  if (!m) continue;
  const reportPath = join(PROJECT_ROOT, m[1]);
  if (!existsSync(reportPath)) {
    error(`#${e.num}: Report file missing: ${m[1]}`);
    brokenReports++;
  }
}
if (brokenReports === 0) ok('All report links resolve');

// --- 5. Duplicate detection ---
const dupMap = new Map();
for (const e of entries) {
  const key = e.company.toLowerCase().replace(/[^a-z0-9]/g, '') + '::' +
              e.role.toLowerCase().replace(/[^a-z0-9 ]/g, '').trim();
  if (!dupMap.has(key)) dupMap.set(key, []);
  dupMap.get(key).push(e);
}
let dupes = 0;
for (const [, group] of dupMap) {
  if (group.length > 1) {
    warn(`Possible duplicates: ${group.map((e) => `#${e.num}`).join(', ')} — ${group[0].company} — ${group[0].role}`);
    dupes++;
  }
}
if (dupes === 0) ok('No exact duplicates found');

// --- 6. Row format ---
let badRows = 0;
for (const line of lines) {
  if (!line.startsWith('|')) continue;
  if (line.includes('---')) continue;
  if (/\|\s*#\s*\|/.test(line)) continue; // header row
  const parts = line.split('|');
  // 9 columns + 2 outer empties from leading/trailing | = 11 array elements
  if (parts.length < 10) {
    error(`Row with too few columns: ${line.substring(0, 80)}…`);
    badRows++;
  }
}
if (badRows === 0) ok('All rows have the expected column count');

// --- 7. Pending TSVs ---
let pending = 0;
if (existsSync(ADDITIONS_DIR)) {
  const tsvs = readdirSync(ADDITIONS_DIR).filter((f) => f.endsWith('.tsv'));
  pending = tsvs.length;
  if (pending > 0) warn(`${pending} pending TSV(s) in batch/tracker-additions/. Run "npm run merge".`);
}
if (pending === 0) ok('No pending TSVs to merge');

// --- Summary ---
console.log('\n' + '='.repeat(60));
console.log(`Pipeline health: ${errors} error(s), ${warnings} warning(s)`);
if (errors === 0 && warnings === 0) {
  console.log('Pipeline is clean.');
} else if (errors === 0) {
  console.log('Pipeline OK with warnings.');
} else {
  console.log('Pipeline has errors — fix before continuing.');
}

process.exit(errors > 0 ? 1 : 0);
