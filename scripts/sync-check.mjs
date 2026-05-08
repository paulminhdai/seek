#!/usr/bin/env node

/**
 * sync-check.mjs — Validate that the seek setup is consistent.
 *
 * Checks:
 *   1. resume.md exists at the project root
 *   2. config/profile.yml exists and looks personalized (no `[Jane Smith]` placeholders)
 *   3. portals.yml exists at the project root
 *   4. data/applications.md and data/pipeline.md exist (or can be created)
 *   5. _shared.md and other mode files don't have suspicious hardcoded metrics
 *   6. article-digest.md freshness if present
 *
 * Run:
 *   npm run sync-check
 */

import { readFileSync, existsSync, statSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = join(__dirname, '..');

const errors = [];
const warnings = [];

function err(msg) { errors.push(msg); }
function warn(msg) { warnings.push(msg); }

// --- 1. resume.md ---
const resumePath = join(PROJECT_ROOT, 'resume.md');
if (!existsSync(resumePath)) {
  err('resume.md not found at the project root. Create it with your resume in Markdown.');
} else {
  const resumeContent = readFileSync(resumePath, 'utf-8');
  if (resumeContent.trim().length < 200) {
    warn('resume.md looks too short (<200 chars). Make sure it contains your full resume.');
  }
  // Check for at least the standard headings
  const expectedHeadings = ['Experience', 'Education', 'Skills'];
  for (const h of expectedHeadings) {
    if (!new RegExp(`^#+ +${h}`, 'm').test(resumeContent)) {
      warn(`resume.md is missing a "${h}" section heading.`);
    }
  }
}

// --- 2. config/profile.yml ---
const profilePath = join(PROJECT_ROOT, 'config', 'profile.yml');
if (!existsSync(profilePath)) {
  err('config/profile.yml not found. Copy from config/profile.example.yml and edit.');
} else {
  const profileContent = readFileSync(profilePath, 'utf-8');
  // The example uses [bracketed] placeholders. If any remain, the profile isn't personalized.
  const placeholders = profileContent.match(/\[[^\]]+\]/g);
  if (placeholders && placeholders.length > 0) {
    warn(`config/profile.yml still has ${placeholders.length} placeholder(s) like ${placeholders[0]}. Edit them.`);
  }
  for (const field of ['full_name', 'email', 'location']) {
    if (!new RegExp(`\\b${field}\\s*:`).test(profileContent)) {
      warn(`config/profile.yml is missing the "${field}" field.`);
    }
  }
}

// --- 3. portals.yml ---
const portalsPath = join(PROJECT_ROOT, 'portals.yml');
if (!existsSync(portalsPath)) {
  warn('portals.yml not found at the project root. Copy from templates/portals.example.yml to enable /seek scan.');
}

// --- 4. data files ---
const appsPath = join(PROJECT_ROOT, 'data', 'applications.md');
if (!existsSync(appsPath)) {
  warn('data/applications.md not found. The agent will create it on first evaluation.');
}
const pipePath = join(PROJECT_ROOT, 'data', 'pipeline.md');
if (!existsSync(pipePath)) {
  warn('data/pipeline.md not found. The agent will create it on first /seek scan.');
}

// --- 5. Hardcoded metrics in mode files ---
const filesToCheck = [
  { path: join(PROJECT_ROOT, 'modes', '_shared.md'), name: 'modes/_shared.md' },
];
// Pattern: round-number metrics (e.g., "100K+ users", "99% uptime", "$1M saved")
const metricPattern = /\b\d{1,4}[KMB]?\+?\s*(users|requests|transactions|clients|customers|hours|days|months|weeks|%|uptime|saved|reduction|MTTR|p\d{2,3})\b/gi;

for (const { path, name } of filesToCheck) {
  if (!existsSync(path)) continue;
  const content = readFileSync(path, 'utf-8');
  const lines = content.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    // Skip instruction lines and comments
    if (/NEVER hardcode/i.test(line) || /\bexample\b/i.test(line) || line.trim().startsWith('#') || line.trim().startsWith('<!--') || line.trim().startsWith('|---')) continue;
    const matches = line.match(metricPattern);
    if (matches) {
      warn(`${name}:${i + 1} — possible hardcoded metric "${matches[0]}". Should this be read from resume.md / article-digest.md?`);
    }
  }
}

// --- 6. article-digest.md freshness ---
const digestPath = join(PROJECT_ROOT, 'article-digest.md');
if (existsSync(digestPath)) {
  const stats = statSync(digestPath);
  const days = Math.round((Date.now() - stats.mtimeMs) / 86400000);
  if (days > 60) {
    warn(`article-digest.md is ${days} days old. Consider updating it if your projects have new metrics.`);
  }
}

// --- Output ---
console.log('\n=== seek sync check ===\n');
if (errors.length === 0 && warnings.length === 0) {
  console.log('All checks passed.');
} else {
  if (errors.length > 0) {
    console.log(`ERRORS (${errors.length}):`);
    for (const e of errors) console.log(`  ERROR: ${e}`);
  }
  if (warnings.length > 0) {
    console.log(`\nWARNINGS (${warnings.length}):`);
    for (const w of warnings) console.log(`  WARN:  ${w}`);
  }
}
console.log('');
process.exit(errors.length > 0 ? 1 : 0);
