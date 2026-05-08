#!/usr/bin/env node

/**
 * merge-tracker.mjs — Merge per-evaluation TSV rows into data/applications.md.
 *
 * Input:
 *   - One .tsv file per evaluation in batch/tracker-additions/.
 *   - Format (single line, 9 tab-separated columns):
 *       num \t date \t company \t role \t status \t score \t pdf \t report \t notes
 *   - Note: in the TSV, status comes BEFORE score.
 *           In data/applications.md, score comes BEFORE status. The script handles the swap.
 *
 * Behavior:
 *   - Validates each status against templates/states.yml. Coerces aliases.
 *   - Dedups against existing entries (by report number, then entry number, then fuzzy company+role).
 *   - If a duplicate has a higher score, updates the existing row in place.
 *   - On success, moves processed TSVs to batch/tracker-additions/merged/.
 *
 * Run:
 *   npm run merge -- [--dry-run] [--verify]
 */

import { readFileSync, writeFileSync, readdirSync, mkdirSync, renameSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = join(__dirname, '..');

const APPS_FILE = join(PROJECT_ROOT, 'data', 'applications.md');
const ADDITIONS_DIR = join(PROJECT_ROOT, 'batch', 'tracker-additions');
const MERGED_DIR = join(ADDITIONS_DIR, 'merged');
const STATES_FILE = join(PROJECT_ROOT, 'templates', 'states.yml');

const DRY_RUN = process.argv.includes('--dry-run');
const VERIFY = process.argv.includes('--verify');

// --- Load canonical statuses + aliases from states.yml ---
function loadStates() {
  if (!existsSync(STATES_FILE)) {
    return [
      { id: 'evaluated', label: 'Evaluated', aliases: [] },
      { id: 'applied', label: 'Applied', aliases: ['submitted', 'sent'] },
      { id: 'responded', label: 'Responded', aliases: ['reply'] },
      { id: 'interview', label: 'Interview', aliases: [] },
      { id: 'offer', label: 'Offer', aliases: [] },
      { id: 'rejected', label: 'Rejected', aliases: [] },
      { id: 'discarded', label: 'Discarded', aliases: ['withdrawn', 'closed'] },
      { id: 'skip', label: 'Skip', aliases: ['no'] },
    ];
  }
  const content = readFileSync(STATES_FILE, 'utf-8');
  const blocks = content.split(/\n\s*-\s+id:\s*/);
  const states = [];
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

const STATES = loadStates();
const ALIAS_MAP = new Map();
for (const s of STATES) {
  ALIAS_MAP.set(s.label.toLowerCase(), s.label);
  ALIAS_MAP.set(s.id.toLowerCase(), s.label);
  for (const a of s.aliases) ALIAS_MAP.set(a.toLowerCase(), s.label);
}

function validateStatus(raw) {
  let s = raw.replace(/\*\*/g, '').replace(/\s+\d{4}-\d{2}-\d{2}.*$/, '').trim();
  const lower = s.toLowerCase();
  if (ALIAS_MAP.has(lower)) return ALIAS_MAP.get(lower);
  console.warn(`WARN: Non-canonical status "${raw}" → defaulting to "Evaluated".`);
  return 'Evaluated';
}

const normCompany = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

function fuzzyRoleMatch(a, b) {
  const wa = a.toLowerCase().split(/\s+/).filter((w) => w.length > 3);
  const wb = b.toLowerCase().split(/\s+/).filter((w) => w.length > 3);
  return wa.filter((w) => wb.some((x) => x.includes(w) || w.includes(x))).length >= 2;
}

const extractReportNum = (s) => {
  const m = s.match(/\[(\d+)\]/);
  return m ? parseInt(m[1], 10) : null;
};

const parseScore = (s) => {
  const m = s.replace(/\*\*/g, '').match(/([\d.]+)/);
  return m ? parseFloat(m[1]) : 0;
};

function parseAppLine(line) {
  const parts = line.split('|').map((s) => s.trim());
  if (parts.length < 10) return null;
  const num = parseInt(parts[1], 10);
  if (isNaN(num) || num === 0) return null;
  return {
    num,
    date: parts[2],
    company: parts[3],
    role: parts[4],
    score: parts[5],
    status: parts[6],
    pdf: parts[7],
    report: parts[8],
    notes: parts[9] || '',
    raw: line,
  };
}

/**
 * Parse the contents of a TSV addition file.
 * Supports tab-separated (preferred) and pipe-delimited (fallback).
 * In TSV form: status comes BEFORE score.
 * In pipe form: score before status (matches the markdown table layout).
 */
function parseAdditionContent(text, filename) {
  text = text.trim();
  if (!text) return null;

  let addition;
  if (text.startsWith('|')) {
    const parts = text.split('|').map((s) => s.trim()).filter(Boolean);
    if (parts.length < 8) {
      console.warn(`WARN: Skipping malformed pipe-delimited ${filename}: ${parts.length} fields.`);
      return null;
    }
    // Pipe form: num | date | company | role | score | status | pdf | report | notes
    addition = {
      num: parseInt(parts[0], 10),
      date: parts[1],
      company: parts[2],
      role: parts[3],
      score: parts[4],
      status: validateStatus(parts[5]),
      pdf: parts[6],
      report: parts[7],
      notes: parts[8] || '',
    };
  } else {
    const parts = text.split('\t');
    if (parts.length < 8) {
      console.warn(`WARN: Skipping malformed TSV ${filename}: ${parts.length} fields.`);
      return null;
    }
    // TSV: num \t date \t company \t role \t status \t score \t pdf \t report \t notes
    addition = {
      num: parseInt(parts[0], 10),
      date: parts[1],
      company: parts[2],
      role: parts[3],
      status: validateStatus(parts[4]),
      score: parts[5],
      pdf: parts[6],
      report: parts[7],
      notes: parts[8] || '',
    };
  }

  if (isNaN(addition.num) || addition.num === 0) {
    console.warn(`WARN: Skipping ${filename}: invalid entry number.`);
    return null;
  }
  return addition;
}

// --- Main ---
if (!existsSync(APPS_FILE)) {
  console.error(`ERROR: ${APPS_FILE} does not exist. Create it first (the agent will, on first run).`);
  process.exit(1);
}

const appContent = readFileSync(APPS_FILE, 'utf-8');
const appLines = appContent.split('\n');
const existing = [];
let maxNum = 0;
for (const line of appLines) {
  if (!line.startsWith('|')) continue;
  if (line.includes('---')) continue;
  if (/\|\s*#\s*\|/.test(line)) continue; // header
  const e = parseAppLine(line);
  if (e) {
    existing.push(e);
    if (e.num > maxNum) maxNum = e.num;
  }
}
console.log(`Existing: ${existing.length} entries, max #${maxNum}.`);

if (!existsSync(ADDITIONS_DIR)) {
  console.log('No batch/tracker-additions/ directory. Nothing to merge.');
  process.exit(0);
}

const tsvFiles = readdirSync(ADDITIONS_DIR).filter((f) => f.endsWith('.tsv'));
if (tsvFiles.length === 0) {
  console.log('No pending additions to merge.');
  process.exit(0);
}

tsvFiles.sort((a, b) => {
  const na = parseInt(a.replace(/\D/g, ''), 10) || 0;
  const nb = parseInt(b.replace(/\D/g, ''), 10) || 0;
  return na - nb;
});

console.log(`Found ${tsvFiles.length} pending addition(s).`);

let added = 0;
let updated = 0;
let skipped = 0;
const newLines = [];

for (const file of tsvFiles) {
  const content = readFileSync(join(ADDITIONS_DIR, file), 'utf-8');
  const addition = parseAdditionContent(content, file);
  if (!addition) { skipped++; continue; }

  // Dedup heuristics, in order:
  // 1. Same report number → same entry.
  // 2. Same entry number → same entry.
  // 3. Same normalized company AND fuzzy role match → same entry.
  let dup = null;
  const reportNum = extractReportNum(addition.report);
  if (reportNum) {
    dup = existing.find((e) => extractReportNum(e.report) === reportNum);
  }
  if (!dup) dup = existing.find((e) => e.num === addition.num);
  if (!dup) {
    const c = normCompany(addition.company);
    dup = existing.find((e) => normCompany(e.company) === c && fuzzyRoleMatch(e.role, addition.role));
  }

  if (dup) {
    const newScore = parseScore(addition.score);
    const oldScore = parseScore(dup.score);
    if (newScore > oldScore) {
      const idx = appLines.indexOf(dup.raw);
      if (idx >= 0) {
        const updatedLine = `| ${dup.num} | ${addition.date} | ${addition.company} | ${addition.role} | ${addition.score} | ${dup.status} | ${dup.pdf} | ${addition.report} | Re-eval ${addition.date} (${oldScore.toFixed(1)}→${newScore.toFixed(1)}). ${addition.notes} |`;
        appLines[idx] = updatedLine;
        updated++;
        console.log(`Update #${dup.num} (${addition.company} — ${addition.role}) ${oldScore.toFixed(1)} → ${newScore.toFixed(1)}.`);
      }
    } else {
      console.log(`Skip ${addition.company} — ${addition.role} (existing #${dup.num} ${oldScore.toFixed(1)} >= new ${newScore.toFixed(1)}).`);
      skipped++;
    }
  } else {
    const num = addition.num > maxNum ? addition.num : ++maxNum;
    if (addition.num > maxNum) maxNum = addition.num;
    const newLine = `| ${num} | ${addition.date} | ${addition.company} | ${addition.role} | ${addition.score} | ${addition.status} | ${addition.pdf} | ${addition.report} | ${addition.notes} |`;
    newLines.push(newLine);
    added++;
    console.log(`Add #${num}: ${addition.company} — ${addition.role} (${addition.score}).`);
  }
}

if (newLines.length > 0) {
  let insertIdx = -1;
  for (let i = 0; i < appLines.length; i++) {
    if (appLines[i].startsWith('|') && appLines[i].includes('---')) {
      insertIdx = i + 1;
      break;
    }
  }
  if (insertIdx >= 0) {
    appLines.splice(insertIdx, 0, ...newLines);
  } else {
    appLines.push(...newLines);
  }
}

if (!DRY_RUN) {
  writeFileSync(APPS_FILE, appLines.join('\n'));
  if (!existsSync(MERGED_DIR)) mkdirSync(MERGED_DIR, { recursive: true });
  for (const f of tsvFiles) {
    renameSync(join(ADDITIONS_DIR, f), join(MERGED_DIR, f));
  }
  console.log(`\nMoved ${tsvFiles.length} TSV(s) to ${MERGED_DIR}/.`);
}

console.log(`\nSummary: +${added} added, ${updated} updated, ${skipped} skipped.`);
if (DRY_RUN) console.log('(dry-run — no changes written)');

if (VERIFY && !DRY_RUN) {
  console.log('\n--- Running verification ---');
  const { execSync } = await import('child_process');
  try {
    execSync(`node ${join(PROJECT_ROOT, 'scripts/verify-pipeline.mjs')}`, { stdio: 'inherit' });
  } catch {
    process.exit(1);
  }
}
