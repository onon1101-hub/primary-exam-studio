#!/usr/bin/env node
/**
 * Syllabus-Driven Daily Question Generator (Primary Exam Studio v2.3.0)
 * - Reads syllabus/focus.json + targeted syllabus/<grade>/<subject>.md blueprints
 * - Generates fresh HK P3/P4/P5/P6 Chinese & Math variants STRICTLY grounded in school exam patterns & traps
 * - Tags every candidate with `syllabusRef` so parents see exact blueprint grounding in 「🛡️ 家長待審區」
 * - Uses Node 22 native fetch + auto model discovery fallback (zero external npm dependencies)
 */
import fs from 'node:fs';
import path from 'node:path';
import { validateQuestionItem } from './qa_check.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const PENDING_PATH = path.join(ROOT, 'data/pending_review.json');
const APPROVED_PATH = path.join(ROOT, 'data/approved_questions.json');
const VERSION_PATH = path.join(ROOT, 'data/version.json');
const FOCUS_PATH = path.join(ROOT, 'syllabus/focus.json');

const API_KEY = (process.env.GEMINI_API_KEY || '').trim();
const PREFERRED_MODEL = (process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite').trim();
const TARGET_COUNT = Math.max(2, Math.min(12, parseInt(process.env.GEN_COUNT || '6', 10) || 6));
const GRADE_FILTER = (process.env.GEN_GRADE || 'ALL').toUpperCase();
const SUBJECT_FILTER = (process.env.GEN_SUBJECT || 'ALL').toLowerCase();
const DRY_RUN = process.env.DRY_RUN === '1' || process.argv.includes('--dry-run');
const MAX_PENDING_QUEUE = 60;

function readJson(p, fallback) {
  try {
    return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch {
    return fallback;
  }
}

function nowHktIso() {
  const d = new Date(Date.now() + 8 * 3600 * 1000);
  return d.toISOString().replace('Z', '+08:00');
}

function todayStamp() {
  return nowHktIso().slice(0, 10).replace(/-/g, '');
}

function dayOfYearHkt() {
  const now = new Date(Date.now() + 8 * 3600 * 1000);
  const start = new Date(Date.UTC(now.getUTCFullYear(), 0, 0));
  return Math.floor((now - start) / 86400000);
}

/**
 * Select syllabus tracks and allocate exact per-track question counts based on focus.json weights.
 */
function buildSyllabusPlan() {
  const focusDoc = readJson(FOCUS_PATH, { activeTracks: [] });
  let candidates = (focusDoc.activeTracks || []).filter((t) => {
    if (t.active === false) return false;
    if (!['chi', 'math'].includes(t.subject)) return false;
    if (GRADE_FILTER !== 'ALL' && t.grade !== GRADE_FILTER) return false;
    if (SUBJECT_FILTER !== 'all' && t.subject !== SUBJECT_FILTER) return false;
    return Boolean(t.blueprint && fs.existsSync(path.join(ROOT, t.blueprint)));
  });

  // Fallback if filter matched an inactive track
  if (candidates.length === 0) {
    candidates = (focusDoc.activeTracks || []).filter((t) => {
      if (!['chi', 'math'].includes(t.subject)) return false;
      if (GRADE_FILTER !== 'ALL' && t.grade !== GRADE_FILTER) return false;
      if (SUBJECT_FILTER !== 'all' && t.subject !== SUBJECT_FILTER) return false;
      return Boolean(t.blueprint && fs.existsSync(path.join(ROOT, t.blueprint)));
    });
  }
  if (candidates.length === 0) {
    throw new Error(`No syllabus blueprint matched filter (grade=${GRADE_FILTER}, subject=${SUBJECT_FILTER})`);
  }

  // Build weighted wheel and rotate by day-of-year so all active grades/subjects rotate fairly
  const weighted = [];
  for (const tr of candidates) {
    const w = Math.max(1, Math.min(5, parseInt(tr.weight || 1, 10) || 1));
    for (let i = 0; i < w; i++) weighted.push(tr);
  }
  const offset = (dayOfYearHkt() * 3) % weighted.length;
  const countsMap = new Map();

  for (let i = 0; i < TARGET_COUNT; i++) {
    const picked = weighted[(offset + i) % weighted.length];
    const key = `${picked.grade}:${picked.subject}`;
    if (!countsMap.has(key)) countsMap.set(key, { track: picked, count: 0 });
    countsMap.get(key).count += 1;
  }

  return Array.from(countsMap.values()).map(({ track, count }) => {
    const mdText = fs.readFileSync(path.join(ROOT, track.blueprint), 'utf8').trim();
    return {
      ...track,
      count,
      markdown: mdText
    };
  });
}

async function discoverFallbackModels(apiKey) {
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`);
    if (!res.ok) return [];
    const data = await res.json();
    const usable = (data.models || [])
      .filter((m) => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes('generateContent'))
      .map((m) => String(m.name || '').replace(/^models\//, ''))
      .filter((name) => /^gemini-/i.test(name) && !/embedding|tts|image|audio|vision|robotics/i.test(name));
    usable.sort((a, b) => {
      const aFlash = /flash/i.test(a) ? 1 : 0;
      const bFlash = /flash/i.test(b) ? 1 : 0;
      if (aFlash !== bFlash) return bFlash - aFlash;
      return b.localeCompare(a, undefined, { numeric: true });
    });
    return usable;
  } catch {
    return [];
  }
}

async function callGeminiWithFallback(apiKey, preferredModel, systemPrompt) {
  const tried = new Set();
  const queue = [preferredModel, 'gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.5-flash'];
  let discovered = false;
  let lastErr = '';

  while (queue.length > 0) {
    const model = queue.shift();
    if (!model || tried.has(model)) continue;
    tried.add(model);

    console.log(`🤖 Calling Gemini (${model}) for ${TARGET_COUNT} syllabus-grounded questions...`);
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: systemPrompt }] }],
        generationConfig: {
          temperature: 0.8,
          responseMimeType: 'application/json'
        }
      })
    });

    if (res.ok) {
      const data = await res.json();
      return { model, data };
    }

    const errText = await res.text();
    lastErr = `Gemini API (${model}) HTTP ${res.status}: ${errText.slice(0, 320)}`;
    console.log(`⚠️  ${lastErr}`);

    if ((res.status === 404 || res.status === 400 || res.status === 429) && !discovered) {
      discovered = true;
      const avail = await discoverFallbackModels(apiKey);
      if (avail.length) {
        console.log(`🔎 Discovered available Gemini models: ${avail.slice(0, 6).join(', ')}`);
        queue.push(...avail.slice(0, 6));
      }
    }
  }
  throw new Error(lastErr || 'No working Gemini model found');
}

async function main() {
  const plan = buildSyllabusPlan();
  const quotaLines = plan.map(
    (p) => `- **${p.grade} ${p.subject === 'chi' ? '中文科' : '數學科'}**：出 **${p.count} 題**（依據 \`${p.blueprint}\`｜本期重點：${(p.focusTopics || []).join('、')}）`
  ).join('\n');

  const blueprintBundle = plan.map(
    (p) => `===== 考綱藍圖：${p.blueprint}（${p.grade} ${p.subject === 'chi' ? '中文科' : '數學科'}｜須出 ${p.count} 題）=====\n${p.markdown}`
  ).join('\n\n');

  console.log('📚 Loaded Syllabus Blueprint Plan:');
  plan.forEach((p) => console.log(`   - ${p.grade} ${p.subject}: ${p.count} Q(s) from ${p.blueprint}`));

  const pendingDoc = readJson(PENDING_PATH, { schemaVersion: '1.0', updatedAt: nowHktIso(), items: [] });
  const approvedDoc = readJson(APPROVED_PATH, { schemaVersion: '1.0', updatedAt: nowHktIso(), items: [] });

  if (!DRY_RUN && pendingDoc.items.length >= MAX_PENDING_QUEUE) {
    console.log(`ℹ️  Pending review queue already has ${pendingDoc.items.length} items (cap ${MAX_PENDING_QUEUE}). Skipping until parent reviews.`);
    process.exit(0);
  }

  const existingIds = new Set([...pendingDoc.items, ...approvedDoc.items].map((x) => x.id));
  const existingPromptSigs = new Set(
    [...pendingDoc.items, ...approvedDoc.items].map((x) =>
      String(x.prompt || '').replace(/<[^>]+>/g, '').replace(/\s+/g, '').slice(0, 60)
    )
  );

  const recentSample = [...pendingDoc.items.slice(-10), ...approvedDoc.items.slice(-10)]
    .map((x) => String(x.prompt || '').replace(/<[^>]+>/g, '').slice(0, 32))
    .join('；');

  const systemPrompt = `你是一位資深香港小學中文科及數學科課程總監與模擬試卷審題專家。
請**嚴格根據下方提供的《學校專屬考綱藍圖（Markdown）》**，為香港小學生（繁體中文・香港書面語）創作合共 ${TARGET_COUNT} 條全新、高質素、零錯誤的**原創變式練習題**！

【今日精準配額（必須嚴格遵守各科年級題數）】
${quotaLines}

【學校專屬考綱藍圖資料庫（出題唯一依據）】
${blueprintBundle}

【嚴格質素、貼題與安全鐵律】
1. **緊扣考綱藍圖出全新變式題**：題目所考的詞彙、成語、數學陷阱與難度必須直接來自上述對應藍圖，絕不可偏離指定年級深度，也不可照抄藍圖內舉例的完全相同數字或原句。
2. **每題必須填寫 "syllabusRef"**：標明所依據的藍圖路徑及具體考點（例如 "syllabus/p6/math.md#百分數反向求原量" 或 "syllabus/p3/chi.md#單元三成語辨析"）。
3. **私隱紅線**：不可出現任何真實香港學校名稱、真實班別名稱或真實學生姓名；人物一律使用「小文、小誠、嘉欣、志明、陳老師」等通用名稱。
4. **數學 100% 精準驗算 + 嚴禁 LaTeX 語法**：必須反覆驗算算式、單位換算（1 cm³ = 1 mL, 1 L = 1000 mL, 時間逢60進1）、百分數基準量與答案，確保 ans 與 workSteps 零誤差。**禁止使用任何 LaTeX 語法**（不可出現 \`\\frac\`、\`\\times\`、\`\\div\` 或 \`$...$\` 數學記號）；分數請直接用清晰純文字寫作 \`7/12\`、\`1又3/8\`，運算符號請用 \`×\`、\`÷\`、\`>\`、\`<\`。
5. **中文零劇透 + MC 選項絕不可重複**：中文題（四選一 MC 為主）必須語境自然、不可把答案字眼劇透在題幹內。A/B/C/D 四個選項必須各具明確區分，**嚴禁出現詞語次序對調但實質相同的選項**（例如不可同時有「明喻、擬人」及「擬人、明喻」）。
6. **單一答案格規範**：凡 \`type\` 為 \`single\` 或 \`word\` 的題目，每題只可問**一個**明確的最終數值問題，**不可拆分成 \`(1)\`、\`(2)\` 兩條子問題**，確保學生填寫單一答案即可自動批改。
7. **每題必附具體 "trapTip"（常見失分陷阱）與清晰 "explain"（詳解）**。
8. **切勿與近期已出題目重複**：${recentSample || '（無）'}

【合法 category 代碼】
- 中文 subject="chi"：idiom_diff, synonym_choice, main_idea, sentence_order, rhetoric, expository, connective_grammar, pinyin_mix
- 數學 subject="math"：math_calc_clever, math_p4_factors_multiples, math_p4_area_perimeter, math_number_puzzle, math_length_measure, math_time_calendar, math_average_logic, math_fraction_compare, math_fraction_percent, math_vol_units, math_circle_geometry, math_volume_displace, math_speed_graph, math_word_traps

請只輸出純 JSON 陣列（不要任何 Markdown 說明文字），每個物件格式嚴格如下：
{
  "subject": "chi" 或 "math",
  "grade": "P3" 或 "P4" 或 "P5" 或 "P6",
  "category": "上述合法代碼之一",
  "catTag": "簡短考點標籤（例如 P6 百分數反向求原量）",
  "syllabusRef": "syllabus/pX/科目.md#具體考點名稱",
  "difficulty": "standard" 或 "advanced" 或 "olympiad",
  "type": "mc" 或 "single" 或 "word",
  "prompt": "完整題目（換行可用 <br>，中文題優先用 mc，非 MC 題只問一個單一數值問題）",
  "options": {"A":"...","B":"...","C":"...","D":"..."} （僅當 type 為 mc 時提供，否則省略；四個選項不可重複或僅次序對調）,
  "ans": "標準答案（mc 填 A/B/C/D；數值題填純數字或標準答案）",
  "acceptAlts": ["其他可接受答案寫法"],
  "unit": "單位（如 元、cm、個，無則空字串）",
  "workSteps": "數學標準列式與計算過程（純文字分數如 7/12，勿用 LaTeX；中文題可空字串）",
  "trapTip": "香港小學生最易失分的具體陷阱提示",
  "explain": "完整解析"
}`;

  function sanitizeMathNotation(val) {
    if (typeof val !== 'string') return val;
    let out = val;
    out = out.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '$1/$2');
    out = out.replace(/\\times\b/g, '×').replace(/\\div\b/g, '÷').replace(/\\cdot\b/g, '×');
    out = out.replace(/\\leq?\b/g, '≤').replace(/\\geq?\b/g, '≥');
    out = out.replace(/\$([^$\n]*[\/<>×÷=≤≥][^$\n]*)\$/g, '$1');
    return out.trim();
  }

  if (DRY_RUN) {
    console.log(`🧪 DRY RUN OK! Assembled syllabus-grounded prompt (${systemPrompt.length.toLocaleString()} chars across ${plan.length} blueprints).`);
    process.exit(0);
  }

  if (!API_KEY) {
    console.log('ℹ️  GEMINI_API_KEY secret is not configured yet — skipping daily generation cleanly.');
    console.log('👉 Add GEMINI_API_KEY under GitHub Repo Settings → Secrets and variables → Actions to enable daily 02:00 HKT generation.');
    process.exit(0);
  }

  const { model: USED_MODEL, data } = await callGeminiWithFallback(API_KEY, PREFERRED_MODEL, systemPrompt);
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  if (!rawText) throw new Error('Gemini returned empty response text');

  let candidates;
  try {
    const cleaned = rawText.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    candidates = JSON.parse(cleaned);
    if (!Array.isArray(candidates) && Array.isArray(candidates.items)) {
      candidates = candidates.items;
    }
  } catch (e) {
    throw new Error(`Failed to parse Gemini JSON: ${e.message}\nRaw: ${rawText.slice(0, 300)}`);
  }

  if (!Array.isArray(candidates)) {
    throw new Error('Gemini output is not a JSON array');
  }

  const stamp = todayStamp();
  const genIso = nowHktIso();
  const accepted = [];
  const rejected = [];

  candidates.forEach((raw, i) => {
    const rawCat = String(raw?.category || '').trim();
    const normCat = rawCat === 'pinyin' ? 'pinyin_mix' : rawCat;
    const subj = String(raw?.subject || '').trim();
    const grd = String(raw?.grade || '').trim().toUpperCase();
    const defaultRef = `syllabus/${grd.toLowerCase()}/${subj}.md`;
    const id = `auto_${stamp}_${subj || 'q'}_${grd || 'px'}_${String(i + 1).padStart(2, '0')}_${Math.random().toString(36).slice(2, 6)}`;
    const cleanOptions = raw?.type === 'mc' && raw?.options && typeof raw.options === 'object'
      ? Object.fromEntries(Object.entries(raw.options).map(([k, v]) => [k, sanitizeMathNotation(String(v || ''))]))
      : undefined;
    const item = {
      id,
      subject: subj,
      grade: grd,
      category: normCat,
      catTag: String(raw?.catTag || `${grd} 考綱藍圖新題`).trim(),
      syllabusRef: String(raw?.syllabusRef || defaultRef).trim(),
      difficulty: ['standard', 'advanced', 'olympiad'].includes(raw?.difficulty) ? raw.difficulty : 'advanced',
      type: String(raw?.type || 'mc').trim(),
      prompt: sanitizeMathNotation(String(raw?.prompt || '')),
      ...(cleanOptions ? { options: cleanOptions } : {}),
      ans: raw?.ans !== undefined && raw?.ans !== null ? sanitizeMathNotation(String(raw.ans)) : '',
      acceptAlts: Array.isArray(raw?.acceptAlts) ? raw.acceptAlts.map((s) => sanitizeMathNotation(String(s))).filter(Boolean) : [],
      unit: typeof raw?.unit === 'string' ? raw.unit.trim() : '',
      workSteps: typeof raw?.workSteps === 'string' ? sanitizeMathNotation(raw.workSteps) : '',
      trapTip: sanitizeMathNotation(String(raw?.trapTip || '')),
      explain: sanitizeMathNotation(String(raw?.explain || '')),
      generatedAt: genIso,
      source: `syllabus-auto:${USED_MODEL}`,
      qaStatus: 'passed',
      qaNotes: `依考綱藍圖生成並通過 Schema v1.0、防劇透、防重複選項及格式檢測`
    };

    const errs = validateQuestionItem(item, `candidate#${i + 1}`);
    const sig = item.prompt.replace(/<[^>]+>/g, '').replace(/\s+/g, '').slice(0, 60);
    if (existingIds.has(item.id)) errs.push('duplicate id');
    if (existingPromptSigs.has(sig)) errs.push('duplicate prompt');

    if (errs.length === 0) {
      existingIds.add(item.id);
      existingPromptSigs.add(sig);
      accepted.push(item);
    } else {
      rejected.push({ idx: i + 1, errs });
    }
  });

  console.log(`📊 Generated ${candidates.length} → ✅ QA Passed: ${accepted.length}, ❌ Rejected: ${rejected.length}`);
  if (rejected.length) {
    rejected.forEach((r) => console.log(`   - Rejected #${r.idx}: ${r.errs.join('; ')}`));
  }

  if (accepted.length === 0) {
    console.log('⚠️  No candidates passed QA this run; keeping existing pending queue unchanged.');
    process.exit(0);
  }

  pendingDoc.updatedAt = genIso;
  pendingDoc.items.push(...accepted);
  fs.writeFileSync(PENDING_PATH, JSON.stringify(pendingDoc, null, 2) + '\n', 'utf8');

  const versionDoc = readJson(VERSION_PATH, { appVersion: '2.3.0', schemaVersion: '1.0' });
  versionDoc.updatedAt = genIso;
  versionDoc.lastAutoGenAt = genIso;
  versionDoc.approvedCount = approvedDoc.items.length;
  versionDoc.pendingCount = pendingDoc.items.length;
  versionDoc.note = `依考綱藍圖自動新增 ${accepted.length} 題至家長待審區`;
  fs.writeFileSync(VERSION_PATH, JSON.stringify(versionDoc, null, 2) + '\n', 'utf8');

  console.log(`✅ Appended ${accepted.length} syllabus-grounded questions to data/pending_review.json (total pending: ${pendingDoc.items.length}).`);
}

main().catch((err) => {
  console.error('❌ daily_generate failed:', err);
  process.exit(1);
});
