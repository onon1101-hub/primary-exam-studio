#!/usr/bin/env node
/**
 * Daily Automated Question Generator (Primary Exam Studio v2.0)
 * - Uses Node 22 native fetch (zero external npm dependencies)
 * - Calls Gemini API (GEMINI_API_KEY) to generate fresh HK P3/P5/P6 Chinese & Math questions
 * - Runs strict Schema v1.0 QA & deduplication before appending to data/pending_review.json
 * - Never writes directly to live student bank: parents review & approve in 「家長待審區」
 */
import fs from 'node:fs';
import path from 'node:path';
import { validateQuestionItem } from './qa_check.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const PENDING_PATH = path.join(ROOT, 'data/pending_review.json');
const APPROVED_PATH = path.join(ROOT, 'data/approved_questions.json');
const VERSION_PATH = path.join(ROOT, 'data/version.json');

const API_KEY = (process.env.GEMINI_API_KEY || '').trim();
const PREFERRED_MODEL = (process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite').trim();
const TARGET_COUNT = Math.max(2, Math.min(12, parseInt(process.env.GEN_COUNT || '6', 10) || 6));
const GRADE_FILTER = (process.env.GEN_GRADE || 'ALL').toUpperCase();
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

async function discoverFallbackModels(apiKey) {
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`);
    if (!res.ok) return [];
    const data = await res.json();
    const usable = (data.models || [])
      .filter((m) => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes('generateContent'))
      .map((m) => String(m.name || '').replace(/^models\//, ''))
      .filter((name) => /^gemini-/i.test(name) && !/embedding|tts|image|audio|vision|robotics/i.test(name));
    // Prefer flash / flash-lite models, newest version first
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

    console.log(`🤖 Calling Gemini (${model}) for ${TARGET_COUNT} fresh questions (grade=${GRADE_FILTER})...`);
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: systemPrompt }] }],
        generationConfig: {
          temperature: 0.85,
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
  if (!API_KEY) {
    console.log('ℹ️  GEMINI_API_KEY secret is not configured yet — skipping daily generation cleanly.');
    console.log('👉 Add GEMINI_API_KEY under GitHub Repo Settings → Secrets and variables → Actions to enable daily 02:00 HKT generation.');
    process.exit(0);
  }

  const pendingDoc = readJson(PENDING_PATH, { schemaVersion: '1.0', updatedAt: nowHktIso(), items: [] });
  const approvedDoc = readJson(APPROVED_PATH, { schemaVersion: '1.0', updatedAt: nowHktIso(), items: [] });

  if (pendingDoc.items.length >= MAX_PENDING_QUEUE) {
    console.log(`ℹ️  Pending review queue already has ${pendingDoc.items.length} items (cap ${MAX_PENDING_QUEUE}). Skipping until parent reviews.`);
    process.exit(0);
  }

  const existingIds = new Set([...pendingDoc.items, ...approvedDoc.items].map((x) => x.id));
  const existingPromptSigs = new Set(
    [...pendingDoc.items, ...approvedDoc.items].map((x) =>
      String(x.prompt || '').replace(/<[^>]+>/g, '').replace(/\s+/g, '').slice(0, 60)
    )
  );

  const chiCount = Math.ceil(TARGET_COUNT / 2);
  const mathCount = TARGET_COUNT - chiCount;
  const gradesHint = GRADE_FILTER === 'ALL' ? 'P3、P4、P5、P6 四個年級均衡分佈' : `全部為 ${GRADE_FILTER}`;
  const recentSample = [...pendingDoc.items.slice(-8), ...approvedDoc.items.slice(-8)]
    .map((x) => String(x.prompt || '').replace(/<[^>]+>/g, '').slice(0, 32))
    .join('；');

  const systemPrompt = `你是一位資深香港小學中文科及數學科課程總監與模擬試卷審題專家。
請嚴格按照香港小學課程標準（繁體中文・香港書面語），創作 ${TARGET_COUNT} 條全新、高質素、零錯誤的模擬練習題（${chiCount} 題中文 + ${mathCount} 題數學；年級分佈：${gradesHint}）。

【嚴格質素與安全要求】
1. 不可出現任何真實香港學校名稱、真實班別名稱或真實學生姓名；人物一律使用「小文、小誠、嘉欣、志明、陳老師」等通用名稱。
2. 數學題必須由你自行反覆驗算，確保算式、單位換算（1 cm³ = 1 mL, 1 L = 1000 mL, 時間逢60進1）、百分數基準量、答案與 workSteps 100% 精確無誤。
3. 中文題（四選一 MC 為主）必須語境自然、干擾選項具辨別度，不可把答案字眼劇透在題幹內。
4. 每題必須附帶切中香港學生常見失分位的 "trapTip"（常見失分陷阱）與清晰 "explain"（詳解）。
5. 切勿與近期已出題目重複：${recentSample || '（無）'}

【合法 category 代碼】
- 中文 subject="chi"：idiom_diff, synonym_choice, main_idea, sentence_order, rhetoric, expository, connective_grammar, pinyin
- 數學 subject="math"：math_calc_clever, math_p4_factors_multiples, math_p4_area_perimeter, math_number_puzzle, math_length_measure, math_time_calendar, math_average_logic, math_fraction_compare, math_fraction_percent, math_vol_units, math_circle_geometry, math_volume_displace, math_speed_graph, math_word_traps

請只輸出純 JSON 陣列（不要任何 Markdown 說明文字），每個物件格式嚴格如下：
{
  "subject": "chi" 或 "math",
  "grade": "P3" 或 "P4" 或 "P5" 或 "P6",
  "category": "上述合法代碼之一",
  "catTag": "簡短考點標籤（例如 P6 百分數連續折扣）",
  "difficulty": "standard" 或 "advanced" 或 "olympiad",
  "type": "mc" 或 "single" 或 "word",
  "prompt": "完整題目（換行可用 <br>，中文題優先用 mc）",
  "options": {"A":"...","B":"...","C":"...","D":"..."} （僅當 type 為 mc 時提供，否則省略）,
  "ans": "標準答案（mc 填 A/B/C/D；數值題填純數字或標準答案）",
  "acceptAlts": ["其他可接受答案寫法"],
  "unit": "單位（如 元、cm、個，無則空字串）",
  "workSteps": "數學標準列式與計算過程（中文題可空字串）",
  "trapTip": "香港小學生最易失分的具體陷阱提示",
  "explain": "完整解析"
}`;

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
    const id = `auto_${stamp}_${raw?.subject || 'q'}_${raw?.grade || 'px'}_${String(i + 1).padStart(2, '0')}_${Math.random().toString(36).slice(2, 6)}`;
    const item = {
      id,
      subject: String(raw?.subject || '').trim(),
      grade: String(raw?.grade || '').trim().toUpperCase(),
      category: String(raw?.category || '').trim(),
      catTag: String(raw?.catTag || `${raw?.grade || ''} 每日新題`).trim(),
      difficulty: ['standard', 'advanced', 'olympiad'].includes(raw?.difficulty) ? raw.difficulty : 'advanced',
      type: String(raw?.type || 'mc').trim(),
      prompt: String(raw?.prompt || '').trim(),
      ...(raw?.type === 'mc' && raw?.options ? { options: raw.options } : {}),
      ans: raw?.ans !== undefined && raw?.ans !== null ? String(raw.ans).trim() : '',
      acceptAlts: Array.isArray(raw?.acceptAlts) ? raw.acceptAlts.map((s) => String(s).trim()).filter(Boolean) : [],
      unit: typeof raw?.unit === 'string' ? raw.unit.trim() : '',
      workSteps: typeof raw?.workSteps === 'string' ? raw.workSteps.trim() : '',
      trapTip: String(raw?.trapTip || '').trim(),
      explain: String(raw?.explain || '').trim(),
      generatedAt: genIso,
      source: `daily-auto:${USED_MODEL}`,
      qaStatus: 'passed',
      qaNotes: '已通過 Schema v1.0、防劇透及重複檢測，待家長審閱'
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

  const versionDoc = readJson(VERSION_PATH, { appVersion: '2.0.0', schemaVersion: '1.0' });
  versionDoc.updatedAt = genIso;
  versionDoc.lastAutoGenAt = genIso;
  versionDoc.approvedCount = approvedDoc.items.length;
  versionDoc.pendingCount = pendingDoc.items.length;
  versionDoc.note = `每日自動產題已新增 ${accepted.length} 題至家長待審區`;
  fs.writeFileSync(VERSION_PATH, JSON.stringify(versionDoc, null, 2) + '\n', 'utf8');

  console.log(`✅ Appended ${accepted.length} QA-verified questions to data/pending_review.json (total pending: ${pendingDoc.items.length}).`);
}

main().catch((err) => {
  console.error('❌ daily_generate failed:', err);
  process.exit(1);
});
