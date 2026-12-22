#!/usr/bin/env node
/**
 * Automated QA Gate for Primary Exam Studio (v2.3.0)
 * Validates:
 * 1. index.html inline JS syntax + no blocking alert/confirm/prompt dialogs
 * 2. PWA manifest.webmanifest + icons + sw.js syntax
 * 3. syllabus/focus.json + all referenced syllabus/*.md blueprints exist & clean
 * 4. data/version.json, data/approved_questions.json, data/pending_review.json Schema v1.0
 * 5. Anti-spoiler, duplicate IDs/prompts, no NaN/undefined artifacts
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const errors = [];
const warnings = [];

function fail(msg) {
  errors.push(msg);
}
function warn(msg) {
  warnings.push(msg);
}

const VALID_CHI_CATS = new Set([
  'vocab_cloze', 'idiom_diff', 'synonym_choice', 'main_idea',
  'sentence_order', 'rhetoric', 'expository', 'connective_grammar',
  'pinyin_mix', 'pinyin', 'reading_deep'
]);
const VALID_MATH_CATS = new Set([
  'math_calc_clever', 'math_p4_factors_multiples', 'math_p4_area_perimeter',
  'math_number_puzzle', 'math_length_measure', 'math_time_calendar',
  'math_average_logic', 'math_fraction_compare', 'math_fraction_percent', 'math_vol_units',
  'math_circle_geometry', 'math_volume_displace', 'math_speed_graph', 'math_word_traps'
]);
const VALID_GRADES = new Set(['P3', 'P4', 'P5', 'P6']);
const VALID_DIFFS = new Set(['standard', 'advanced', 'olympiad']);
const VALID_TYPES = new Set(['mc', 'single', 'multi', 'word']);

// 1. Check PWA manifest & icons
const manifestPath = path.join(ROOT, 'manifest.webmanifest');
if (!fs.existsSync(manifestPath)) {
  fail('Missing manifest.webmanifest');
} else {
  try {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    if (!manifest.name || !manifest.short_name) fail('manifest.webmanifest missing name/short_name');
    for (const ic of manifest.icons || []) {
      const iconFile = path.join(ROOT, ic.src.replace(/^\.\//, ''));
      if (!fs.existsSync(iconFile)) fail(`Manifest references missing icon: ${ic.src}`);
    }
  } catch (e) {
    fail(`Invalid manifest.webmanifest JSON: ${e.message}`);
  }
}

// 2. Check sw.js syntax
const swPath = path.join(ROOT, 'sw.js');
if (!fs.existsSync(swPath)) {
  fail('Missing sw.js');
} else {
  try {
    new vm.Script(fs.readFileSync(swPath, 'utf8'), { filename: 'sw.js' });
  } catch (e) {
    fail(`sw.js syntax error: ${e.message}`);
  }
}

// 3. Check syllabus/focus.json and referenced markdown blueprints
const focusPath = path.join(ROOT, 'syllabus/focus.json');
let syllabusCount = 0;
if (!fs.existsSync(focusPath)) {
  fail('Missing syllabus/focus.json');
} else {
  try {
    const focusDoc = JSON.parse(fs.readFileSync(focusPath, 'utf8'));
    if (!Array.isArray(focusDoc.activeTracks) || focusDoc.activeTracks.length === 0) {
      fail('syllabus/focus.json activeTracks must be a non-empty array');
    } else {
      for (const tr of focusDoc.activeTracks) {
        if (!VALID_GRADES.has(tr.grade)) fail(`syllabus/focus.json invalid grade: ${tr.grade}`);
        const bpPath = path.join(ROOT, tr.blueprint || '');
        if (!tr.blueprint || !fs.existsSync(bpPath)) {
          fail(`syllabus/focus.json references missing blueprint: ${tr.blueprint}`);
        } else {
          const md = fs.readFileSync(bpPath, 'utf8').trim();
          if (md.length < 80) fail(`Syllabus blueprint too short: ${tr.blueprint}`);
          if (/ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AIzaSy[A-Za-z0-9_-]{20,}/.test(md)) {
            fail(`Potential secret leak in ${tr.blueprint}`);
          }
          syllabusCount++;
        }
      }
    }
  } catch (e) {
    fail(`Invalid syllabus/focus.json: ${e.message}`);
  }
}

// 4. Check index.html if present
const indexPath = path.join(ROOT, 'index.html');
if (!fs.existsSync(indexPath)) {
  fail('Missing index.html');
} else {
  const html = fs.readFileSync(indexPath, 'utf8');
  if (!html.includes('manifest.webmanifest')) fail('index.html missing <link rel="manifest">');
  if (!html.includes('sw.js')) fail('index.html missing Service Worker registration');

  const scriptRegex = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;
  let match;
  let idx = 0;
  while ((match = scriptRegex.exec(html)) !== null) {
    idx++;
    const code = match[1];
    try {
      new vm.Script(code, { filename: `index.html#script-${idx}` });
    } catch (e) {
      fail(`index.html inline script #${idx} syntax error: ${e.message}`);
    }
    const stripped = code
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/(^|[^:\\])\/\/.*$/gm, '$1');
    if (/(?<![.\w$])(?:window\.)?(?:alert|confirm|prompt)\s*\(/.test(stripped)) {
      fail(`index.html inline script #${idx} calls forbidden browser dialog (alert/confirm/prompt)`);
    }
  }
  if (idx === 0) fail('index.html contains no inline scripts');
}

// 5. Validate cloud data JSON files
export function validateQuestionItem(item, sourceLabel) {
  const errs = [];
  if (!item || typeof item !== 'object') return [`${sourceLabel}: item is not an object`];
  const reqStr = ['id', 'subject', 'grade', 'category', 'type', 'prompt', 'explain', 'trapTip'];
  for (const k of reqStr) {
    if (typeof item[k] !== 'string' || !item[k].trim()) {
      errs.push(`${sourceLabel} [${item.id || '?'}]: missing or empty "${k}"`);
    }
  }
  if (!['chi', 'math'].includes(item.subject)) {
    errs.push(`${sourceLabel} [${item.id}]: unsupported subject "${item.subject}"`);
  }
  if (!VALID_GRADES.has(item.grade)) {
    errs.push(`${sourceLabel} [${item.id}]: invalid grade "${item.grade}"`);
  }
  if (item.subject === 'chi' && !VALID_CHI_CATS.has(item.category)) {
    errs.push(`${sourceLabel} [${item.id}]: invalid Chinese category "${item.category}"`);
  }
  if (item.subject === 'math' && !VALID_MATH_CATS.has(item.category)) {
    errs.push(`${sourceLabel} [${item.id}]: invalid Math category "${item.category}"`);
  }
  if (item.difficulty && !VALID_DIFFS.has(item.difficulty)) {
    errs.push(`${sourceLabel} [${item.id}]: invalid difficulty "${item.difficulty}"`);
  }
  if (!VALID_TYPES.has(item.type)) {
    errs.push(`${sourceLabel} [${item.id}]: invalid type "${item.type}"`);
  }
  if (item.ans === undefined || item.ans === null || (typeof item.ans === 'string' && !item.ans.trim())) {
    errs.push(`${sourceLabel} [${item.id}]: missing "ans"`);
  }

  if (item.type === 'mc') {
    if (!item.options || typeof item.options !== 'object') {
      errs.push(`${sourceLabel} [${item.id}]: MC question missing options object`);
    } else {
      const exactSeen = new Set();
      const unorderedSeen = new Set();
      for (const optKey of ['A', 'B', 'C', 'D']) {
        if (typeof item.options[optKey] !== 'string' || !item.options[optKey].trim()) {
          errs.push(`${sourceLabel} [${item.id}]: MC option ${optKey} missing/empty`);
        } else {
          const val = item.options[optKey].trim();
          const compact = val.replace(/\s+/g, '');
          if (exactSeen.has(compact)) {
            errs.push(`${sourceLabel} [${item.id}]: duplicate MC option "${val}"`);
          }
          exactSeen.add(compact);
          const tokens = val.split(/[、，,\/\s與及和]+/).map((s) => s.trim()).filter(Boolean);
          if (tokens.length >= 2 && tokens.length <= 4) {
            const sig = [...tokens].sort().join('|');
            if (unorderedSeen.has(sig)) {
              errs.push(`${sourceLabel} [${item.id}]: unordered duplicate MC option "${val}"`);
            }
            unorderedSeen.add(sig);
          }
        }
      }
      if (!['A', 'B', 'C', 'D'].includes(String(item.ans).trim().toUpperCase())) {
        errs.push(`${sourceLabel} [${item.id}]: MC ans "${item.ans}" must be A/B/C/D`);
      }
    }
  }

  if (item.type !== 'mc') {
    const cleanP = String(item.prompt || '').replace(/<[^>]+>/g, ' ');
    if (/(?:\(1\)|（1）)[\s\S]*(?:\(2\)|（2）)/.test(cleanP)) {
      errs.push(`${sourceLabel} [${item.id}]: multi-subquestion prompt ((1)/(2)) incompatible with single-answer input`);
    }
  }

  if (item.rhetoricTags !== undefined && item.rhetoricTags !== null) {
    const validTags = Array.isArray(item.rhetoricTags)
      && item.rhetoricTags.every((t) => typeof t === 'string' && t.trim().length > 0);
    if (!validTags) {
      errs.push(`${sourceLabel} [${item.id}]: optional "rhetoricTags" must be an array of non-empty strings`);
    }
  }

  if (item.subject === 'chi' && item.type !== 'mc') {
    const cleanPrompt = String(item.prompt || '').replace(/<[^>]+>/g, '');
    const ansArr = Array.isArray(item.ans) ? item.ans : [item.ans];
    for (const rawAns of ansArr) {
      if (typeof rawAns === 'string' && rawAns.trim().length >= 2) {
        if (cleanPrompt.includes(rawAns.trim())) {
          errs.push(`${sourceLabel} [${item.id}]: SPOILER — answer "${rawAns}" appears verbatim in prompt`);
        }
      }
    }
  }

  const checkLatexFields = [
    item.prompt,
    item.workSteps,
    item.trapTip,
    item.explain,
    ...(item.options && typeof item.options === 'object' ? Object.values(item.options) : [])
  ].filter((v) => typeof v === 'string').join('\n');
  if (/\\(?:frac|times|div|cdot|leq|geq|le|ge|sqrt|left|right)\b|\$[^$\n]*\\[a-zA-Z]+[^$\n]*\$/.test(checkLatexFields)) {
    errs.push(`${sourceLabel} [${item.id}]: contains raw LaTeX syntax (use plain fractions like 7/12 instead of \\frac)`);
  }

  const serialized = JSON.stringify(item);
  if (/\bNaN\b|\bundefined\b/.test(serialized)) {
    errs.push(`${sourceLabel} [${item.id}]: contains NaN or undefined artifact`);
  }
  return errs;
}

// 4b. Check curriculum_p3.js & curriculum_p6.js syntax and no "原校" leakage in index.html
for (const curRel of ['data/curriculum_p3.js', 'data/curriculum_p6.js']) {
  const curPath = path.join(ROOT, curRel);
  if (fs.existsSync(curPath)) {
    try {
      new vm.Script(fs.readFileSync(curPath, 'utf8'), { filename: curRel });
    } catch (e) {
      fail(`${curRel} syntax error: ${e.message}`);
    }
  }
}
if (fs.existsSync(indexPath)) {
  const indexContent = fs.readFileSync(indexPath, 'utf8');
  if (/原校/.test(indexContent)) {
    fail('index.html still contains "原校" wording — must use generic mock titles/descriptions');
  }
}

const seenIds = new Set();
const seenPromptSigs = new Set();
let pendingCount = 0;
let approvedCount = 0;

for (const fileSpec of [
  { rel: 'data/approved_questions.json', role: 'approved' },
  { rel: 'data/pending_review.json', role: 'pending' }
]) {
  const fullPath = path.join(ROOT, fileSpec.rel);
  if (!fs.existsSync(fullPath)) {
    fail(`Missing ${fileSpec.rel}`);
    continue;
  }
  try {
    const doc = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
    if (!Array.isArray(doc.items)) {
      fail(`${fileSpec.rel}: "items" must be an array`);
      continue;
    }
    if (fileSpec.role === 'pending') pendingCount = doc.items.length;
    if (fileSpec.role === 'approved') approvedCount = doc.items.length;

    for (const item of doc.items) {
      const itemErrs = validateQuestionItem(item, fileSpec.rel);
      errors.push(...itemErrs);
      if (item && item.id) {
        if (seenIds.has(item.id)) fail(`Duplicate question ID across cloud banks: ${item.id}`);
        seenIds.add(item.id);
      }
      if (item && item.prompt) {
        const sig = String(item.prompt).replace(/<[^>]+>/g, '').replace(/\s+/g, '').slice(0, 60);
        if (seenPromptSigs.has(sig)) fail(`Duplicate prompt detected (${item.id}): "${sig}"`);
        seenPromptSigs.add(sig);
      }
    }
  } catch (e) {
    fail(`Invalid JSON in ${fileSpec.rel}: ${e.message}`);
  }
}

const versionPath = path.join(ROOT, 'data/version.json');
if (!fs.existsSync(versionPath)) {
  fail('Missing data/version.json');
} else {
  try {
    const v = JSON.parse(fs.readFileSync(versionPath, 'utf8'));
    if (!v.appVersion || !v.schemaVersion) fail('data/version.json missing appVersion/schemaVersion');
    if (typeof v.pendingCount === 'number' && v.pendingCount !== pendingCount) {
      warn(`data/version.json pendingCount (${v.pendingCount}) != actual (${pendingCount})`);
    }
    if (typeof v.approvedCount === 'number' && v.approvedCount !== approvedCount) {
      warn(`data/version.json approvedCount (${v.approvedCount}) != actual (${approvedCount})`);
    }
  } catch (e) {
    fail(`Invalid data/version.json: ${e.message}`);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(`🔍 QA Check Summary: approved=${approvedCount}, pending=${pendingCount}, syllabusBlueprints=${syllabusCount}`);
  if (warnings.length) {
    console.log(`⚠️  Warnings (${warnings.length}):`);
    warnings.forEach((w) => console.log(`   - ${w}`));
  }
  if (errors.length) {
    console.error(`❌ QA FAILED (${errors.length} errors):`);
    errors.forEach((e) => console.error(`   - ${e}`));
    process.exit(1);
  }
  console.log('✅ All QA checks passed!');
}
