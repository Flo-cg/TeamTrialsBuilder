/*
 * Uma Musume Team Trials Builder — GameTora data scraper
 *
 * Pulls the current GLOBAL roster + aptitudes + "Chibi 2" artwork from
 * gametora.com and writes a self-contained data file for the offline app.
 *
 * Usage:  node tools/scrape.mjs
 */

import { mkdir, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const DATA_DIR = path.join(ROOT, "data");
const CHIBI_DIR = path.join(ROOT, "assets", "chibi");
const PORTRAIT_DIR = path.join(ROOT, "assets", "portrait");
const BASE = "https://gametora.com";
const SITEMAP_URL = `${BASE}/sitemap-0.xml`;
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) UmaTeamTrialsBuilder/1.0";
const CONCURRENCY = 5;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchText(url, tries = 4) {
  let lastErr;
  for (let attempt = 1; attempt <= tries; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { "user-agent": UA, "accept-language": "en-US,en;q=0.9" },
        signal: AbortSignal.timeout(45000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.text();
    } catch (err) {
      lastErr = err;
      if (attempt < tries) await sleep(600 * attempt);
    }
  }
  throw lastErr;
}

async function mapLimit(items, limit, fn) {
  const results = new Array(items.length);
  let cursor = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (cursor < items.length) {
      const index = cursor++;
      results[index] = await fn(items[index], index);
    }
  });
  await Promise.all(workers);
  return results;
}

function extractNextData(html) {
  const match = html.match(
    /<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/,
  );
  if (!match) throw new Error("__NEXT_DATA__ not found");
  return JSON.parse(match[1]);
}

function findChibi(html, cardId) {
  const urls = [
    ...new Set(
      (html.match(
        /https:\/\/media\.gametora\.com\/umamusume\/characters\/chibi\/[^"'\\\s]+?\.png/g,
      ) || []),
    ),
  ];
  return (
    urls.find((u) => u.endsWith(`/${cardId}_0011.png`)) ||
    urls.find((u) => u.endsWith(`/${cardId}_0010.png`)) ||
    urls[0] ||
    null
  );
}

const APTITUDE_KEYS = [
  "turf",
  "dirt",
  "sprint",
  "mile",
  "medium",
  "long",
  "front",
  "pace",
  "late",
  "end",
];

async function downloadImage(url, dest) {
  const res = await fetch(url, {
    headers: { "user-agent": UA },
    signal: AbortSignal.timeout(45000),
  });
  if (!res.ok) throw new Error(`image HTTP ${res.status}`);
  const bytes = Buffer.from(await res.arrayBuffer());
  await writeFile(dest, bytes);
  return bytes.length;
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

async function main() {
  await mkdir(DATA_DIR, { recursive: true });
  await mkdir(CHIBI_DIR, { recursive: true });
  await mkdir(PORTRAIT_DIR, { recursive: true });

  console.log("Fetching sitemap…");
  const sitemap = await fetchText(SITEMAP_URL);

  const links = new Map();
  for (const m of sitemap.matchAll(
    /<loc>(https:\/\/gametora\.com\/umamusume\/characters\/(\d+)-[a-z0-9-]+)<\/loc>/g,
  )) {
    const [, url, id] = m;
    links.set(Number(id), url);
  }
  console.log(`Found ${links.size} character pages in sitemap.`);

  const today = todayISO();
  const entries = [];

  await mapLimit([...links.entries()], CONCURRENCY, async ([cardId, url], i) => {
    try {
      const html = await fetchText(url);
      const nd = extractNextData(html);
      const item = nd.props?.pageProps?.itemData;
      if (!item) throw new Error("missing itemData");
      const releaseEn = item.release_en || null;
      const releaseJp = item.release || null;
      const releaseKo = item.release_ko || null;
      const releaseTw = item.release_zh_tw || null;
      // Upcoming = not released on Global yet (no date, or a future date).
      const upcoming = !releaseEn || releaseEn > today;

      const chibiUrl = findChibi(html, cardId);
      let chibiFile = null;
      if (chibiUrl) {
        chibiFile = `assets/chibi/${cardId}.png`;
        const dest = path.join(CHIBI_DIR, `${cardId}.png`);
        if (!existsSync(dest)) {
          try {
            await downloadImage(chibiUrl, dest);
          } catch (err) {
            console.warn(`  warn  chibi failed for ${cardId}: ${err.message}`);
            chibiFile = null;
          }
        }
      }

      const portraitUrl = `https://media.gametora.com/umamusume/characters/portrait/trainee/256/${cardId}.png`;
      const portraitDest = path.join(PORTRAIT_DIR, `${cardId}.png`);
      let portraitFile = null;
      try {
        if (!existsSync(portraitDest)) {
          await downloadImage(portraitUrl, portraitDest);
        }
        portraitFile = `assets/portrait/${cardId}.png`;
      } catch (err) {
        console.warn(`  warn  portrait failed for ${cardId}: ${err.message}`);
      }

      const aptitude = {};
      (item.aptitude || []).forEach((grade, idx) => {
        aptitude[APTITUDE_KEYS[idx]] = grade;
      });

      const stripTitle = (value) =>
        String(value || "")
          .replace(/^\[|\]$/g, "")
          .trim();

      entries.push({
        id: cardId,
        charId: item.char_id,
        name: item.name_en,
        nameJp: item.name_jp || item.name_en,
        nameKo: item.name_ko || item.name_en,
        nameTw: item.name_tw || item.name_en,
        title: (item.title || "").trim(),
        titleGl: (item.title_en_gl || "").replace(/^\[|\]$/g, "").trim(),
        titleJp: stripTitle(item.title_jp || item.title),
        titleKo: stripTitle(item.title_ko),
        titleTw: stripTitle(item.title_tw),
        version: (item.version || "").trim(),
        urlName: item.url_name || `${cardId}`,
        rarity: item.rarity || 3,
        release: releaseEn,
        releaseEn,
        releaseJp,
        releaseKo,
        releaseTw,
        upcoming,
        aptitude,
        chibi: chibiFile,
        portrait: portraitFile,
      });

      console.log(
        `  ${upcoming ? "coming" : "ok    "} ${item.name_en} #${cardId} ` +
          `(global: ${releaseEn || "not yet"}; jp: ${releaseJp || "—"})`,
      );
    } catch (err) {
      console.warn(`  fail  #${cardId} ${url}: ${err.message}`);
    }
    if ((i + 1) % 10 === 0) console.log(`  … ${i + 1}/${links.size}`);
  });

  const sortDate = (c) => c.releaseEn || c.releaseJp || "9999-12-31";
  entries.sort(
    (a, b) =>
      Number(a.upcoming) - Number(b.upcoming) ||
      sortDate(a).localeCompare(sortDate(b)) ||
      a.id - b.id,
  );

  const releasedCount = entries.filter((c) => !c.upcoming).length;
  const upcomingCount = entries.length - releasedCount;

  // Stable cache-busting key for artwork. It only changes when the roster or an
  // image path changes, so daily refreshes do not force users to re-download
  // every chibi.
  const artVersion = createHash("sha1")
    .update(
      entries
        .map((c) => `${c.id}:${c.chibi || ""}`)
        .sort()
        .join("|"),
    )
    .digest("hex")
    .slice(0, 10);

  const meta = {
    scrapedAt: new Date().toISOString(),
    artVersion,
    source: SITEMAP_URL,
    server: "Global",
    count: entries.length,
    released: releasedCount,
    upcoming: upcomingCount,
  };

  await writeFile(
    path.join(DATA_DIR, "characters.json"),
    JSON.stringify({ meta, characters: entries }, null, 2),
  );
  await writeFile(
    path.join(DATA_DIR, "characters.js"),
    `/* Generated by tools/scrape.mjs on ${meta.scrapedAt} — ${entries.length} characters (${releasedCount} released, ${upcomingCount} upcoming) */\n` +
      `window.UMA_DATA = ${JSON.stringify({ meta, characters: entries }, null, 2)};\n`,
  );

  const newest = entries
    .filter((c) => !c.upcoming)
    .sort((a, b) => (a.releaseEn || "").localeCompare(b.releaseEn || ""))
    .at(-1);
  console.log(
    `\nDone. ${entries.length} characters written (${releasedCount} released, ${upcomingCount} upcoming).`,
  );
  console.log(`Newest Global release: ${newest?.name} (${newest?.releaseEn})`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
