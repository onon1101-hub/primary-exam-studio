#!/usr/bin/env node
/**
 * CLI Helper to approve or reject items in data/pending_review.json
 * Usage:
 *   node scripts/approve_pending.mjs --all
 *   node scripts/approve_pending.mjs --ids id1,id2
 *   node scripts/approve_pending.mjs --reject id3
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const PENDING_PATH = path.join(ROOT, 'data/pending_review.json');
const APPROVED_PATH = path.join(ROOT, 'data/approved_questions.json');
const VERSION_PATH = path.join(ROOT, 'data/version.json');

const args = process.argv.slice(2);
const approveAll = args.includes('--all');
const idsIdx = args.indexOf('--ids');
const rejIdx = args.indexOf('--reject');
const approveIds = new Set(idsIdx >= 0 && args[idsIdx + 1] ? args[idsIdx + 1].split(',').map((s) => s.trim()).filter(Boolean) : []);
const rejectIds = new Set(rejIdx >= 0 && args[rejIdx + 1] ? args[rejIdx + 1].split(',').map((s) => s.trim()).filter(Boolean) : []);

if (!approveAll && approveIds.size === 0 && rejectIds.size === 0) {
  console.log('Usage: node scripts/approve_pending.mjs [--all | --ids id1,id2 | --reject id3]');
  process.exit(0);
}

const nowIso = new Date(Date.now() + 8 * 3600 * 1000).toISOString().replace('Z', '+08:00');
const pendingDoc = JSON.parse(fs.readFileSync(PENDING_PATH, 'utf8'));
const approvedDoc = JSON.parse(fs.readFileSync(APPROVED_PATH, 'utf8'));
const versionDoc = JSON.parse(fs.readFileSync(VERSION_PATH, 'utf8'));

const existingApprovedIds = new Set(approvedDoc.items.map((x) => x.id));
const remaining = [];
let moved = 0;
let dropped = 0;

for (const item of pendingDoc.items) {
  if (rejectIds.has(item.id)) {
    dropped++;
    continue;
  }
  if (approveAll || approveIds.has(item.id)) {
    if (!existingApprovedIds.has(item.id)) {
      approvedDoc.items.push({ ...item, approvedAt: nowIso });
      existingApprovedIds.add(item.id);
      moved++;
    }
    continue;
  }
  remaining.push(item);
}

pendingDoc.items = remaining;
pendingDoc.updatedAt = nowIso;
approvedDoc.updatedAt = nowIso;
versionDoc.updatedAt = nowIso;
versionDoc.approvedCount = approvedDoc.items.length;
versionDoc.pendingCount = pendingDoc.items.length;

fs.writeFileSync(PENDING_PATH, JSON.stringify(pendingDoc, null, 2) + '\n', 'utf8');
fs.writeFileSync(APPROVED_PATH, JSON.stringify(approvedDoc, null, 2) + '\n', 'utf8');
fs.writeFileSync(VERSION_PATH, JSON.stringify(versionDoc, null, 2) + '\n', 'utf8');

console.log(`✅ Approved ${moved}, Rejected ${dropped}. Live approved=${approvedDoc.items.length}, remaining pending=${pendingDoc.items.length}.`);
