#!/usr/bin/env node

/**
 * dedup-tracker.mjs — Collapse duplicate company+role entries in data/applications.md.
 *
 * Behavior:
 *   - Groups by normalized company name + fuzzy role match.
 *   - Keeps the entry with the highest score.
 *   - Promotes the keeper's status to the highest-rank status from the cluster
 *     (so an Applied row isn't lost in favor of an Evaluated duplicate).
 *   - Writes a backup at data/applications.md.bak.
 *
 * Run:
 *   npm run dedup -- [--dry-run]
 */

import { readFileSync, writeFileSync, copyFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = join(__dirname, '..');

const APPS_FILE = join(PROJECT_ROOT, 'data', 'applications.md');
const DRY_RUN = process.argv.includes('--dry-run');

// Higher number = more advanced in the funnel, so promote toward it.
const STATUS_RANK = {
  skip: 0,
  discarded: 0,
  rejected: 1, // terminal but a real outcome
  evaluated: 2,
  applied: 3,
  responded: 4,
  interview: 5,
  offer: 6,
};

const normalizeCompany = (s) => s.toLowerCase().replace(/[()]/g, '').replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
const normalizeRole = (s) => s.toLowerCase().replace(/[()]/g, ' ').replace(/[^a-z0-9 /]/g, '').replace(/\s+/g, ' ').trim();

function roleMatch(a, b) {
  const wordsA = normalizeRole(a).split(/\s+/).filter((w) => w.length > 3);
  const wordsB = normalizeRole(b).split(/\s+/).filter((w) => w.length > 3);
  const overlap = wordsA.filter((w) => wordsB.some((wb) => wb.includes(w) || w.includes(wb)));
  return overlap.length >= 2;
}

const parseScore = (s) => {
  const m = s.replace(/\*\*/g, '').match(/([\d.]+)/);
  return m ? parseFloat(m[1]) : 0;
};

function parseLine(line) {
  const parts = line.split('|').map((s) => s.trim());
  if (parts.length < 10) return null;
  const num = parseInt(parts[1], 10);
  if (isNaN(num)) return null;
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

if (!existsSync(APPS_FILE)) {
  console.log('No data/applications.md found. Nothing to dedup.');
  process.exit(0);
}

const content = readFileSync(APPS_FILE, 'utf-8');
const lines = content.split('\n');

const entries = [];
const lineIndex = new Map();
for (let i = 0; i < lines.length; i++) {
  if (!lines[i].startsWith('|')) continue;
  const e = parseLine(lines[i]);
  if (e && e.num > 0) {
    entries.push(e);
    lineIndex.set(e.num, i);
  }
}

console.log(`Loaded ${entries.length} entries.`);

const groups = new Map();
for (const e of entries) {
  const key = normalizeCompany(e.company);
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key).push(e);
}

const linesToRemove = new Set();
let removed = 0;
let promoted = 0;

for (const [, list] of groups) {
  if (list.length < 2) continue;
  const processed = new Set();
  for (let i = 0; i < list.length; i++) {
    if (processed.has(i)) continue;
    const cluster = [list[i]];
    processed.add(i);
    for (let j = i + 1; j < list.length; j++) {
      if (processed.has(j)) continue;
      if (roleMatch(list[i].role, list[j].role)) {
        cluster.push(list[j]);
        processed.add(j);
      }
    }
    if (cluster.length < 2) continue;

    cluster.sort((a, b) => parseScore(b.score) - parseScore(a.score));
    const keeper = cluster[0];

    let bestStatus = keeper.status;
    let bestRank = STATUS_RANK[bestStatus.toLowerCase()] ?? 0;
    let bestSourceNum = keeper.num;
    for (let k = 1; k < cluster.length; k++) {
      const r = STATUS_RANK[cluster[k].status.toLowerCase()] ?? 0;
      if (r > bestRank) {
        bestRank = r;
        bestStatus = cluster[k].status;
        bestSourceNum = cluster[k].num;
      }
    }

    if (bestStatus !== keeper.status) {
      const idx = lineIndex.get(keeper.num);
      if (idx !== undefined) {
        const parts = lines[idx].split('|').map((s) => s.trim());
        parts[6] = bestStatus;
        lines[idx] = '| ' + parts.slice(1, -1).join(' | ') + ' |';
        console.log(`Promote #${keeper.num} status to "${bestStatus}" (from #${bestSourceNum}).`);
        promoted++;
      }
    }

    for (let k = 1; k < cluster.length; k++) {
      const idx = lineIndex.get(cluster[k].num);
      if (idx !== undefined) {
        linesToRemove.add(idx);
        removed++;
        console.log(`Remove #${cluster[k].num} (${cluster[k].company} — ${cluster[k].role}) → kept #${keeper.num}.`);
      }
    }
  }
}

const sortedRemove = [...linesToRemove].sort((a, b) => b - a);
for (const idx of sortedRemove) {
  lines.splice(idx, 1);
}

console.log(`\n${removed} duplicate(s) removed, ${promoted} status promotion(s).`);

if (!DRY_RUN && (removed > 0 || promoted > 0)) {
  copyFileSync(APPS_FILE, APPS_FILE + '.bak');
  writeFileSync(APPS_FILE, lines.join('\n'));
  console.log(`Wrote ${APPS_FILE} (backup: ${APPS_FILE}.bak)`);
} else if (DRY_RUN) {
  console.log('(dry-run — no changes written)');
} else {
  console.log('No duplicates found.');
}
