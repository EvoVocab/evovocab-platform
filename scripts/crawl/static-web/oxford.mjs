import * as cheerio from 'cheerio';
import fs from 'node:fs/promises';
import path from 'node:path';
import { OXFORD_BASE_URL, OXFORD_WORDLIST_URL, CRAWL_CONFIG } from './config.mjs';
import { rootDir } from '../../utils.js';
import { fetchHtml, toAbsUrl, cleanText, sleep } from '../utils.mjs';

const OUTPUT_DIR = path.join(rootDir, 'data/raw');
const INDEX_FILE = path.join(OUTPUT_DIR, 'oxford-5000-index.json');
const FULL_FILE = path.join(OUTPUT_DIR, 'oxford-5000-full.json');

// Bước 1: Bóc tách danh sách mục từ từ trang oxford 3000-5000
function parseWordList(html) {
  const $ = cheerio.load(html);
  const items = [];

  $('ul.top-g > li').each((idx, el) => {
    const li = $(el);
    const linkEl = li.find('a').first();
    const ox3000 = li.attr('data-ox3000') || null;
    const ox5000 = li.attr('data-ox5000') || null;
    const cefr = (ox3000 || ox5000 || '').toUpperCase() || null;

    items.push({
      id: idx + 1,
      word: li.attr('data-hw') || cleanText(linkEl.text()),
      pos: cleanText(li.find('.pos').first().text()),
      cefr,
      oxford_list: ox3000 ? 'Oxford 3000' : ox5000 ? 'Oxford 5000' : null,
      pronunciation: {
        uk: {
          ipa: null,
          mp3: toAbsUrl(OXFORD_BASE_URL, li.find('.pron-uk').attr('data-src-mp3')),
          ogg: toAbsUrl(OXFORD_BASE_URL, li.find('.pron-uk').attr('data-src-ogg')),
        },
        us: {
          ipa: null,
          mp3: toAbsUrl(OXFORD_BASE_URL, li.find('.pron-us').attr('data-src-mp3')),
          ogg: toAbsUrl(OXFORD_BASE_URL, li.find('.pron-us').attr('data-src-ogg')),
        },
      },
      detail_url: toAbsUrl(OXFORD_BASE_URL, linkEl.attr('href')),
    });
  });

  return items;
}

// Bước 2: Bóc tách chi tiết từng trang /definition/english/...
function parseWordDetail(html, baseItem) {
  const $ = cheerio.load(html);
  const entry = $('.entry').first();

  if (!entry.length) {
    return {
      ...baseItem,
      senses: [],
      extra_examples: [],
      word_origin: null,
      word_family: [],
      related_entries: [],
    };
  }

  const ukIpa = cleanText(entry.find('.webtop .phons_br .phon').first().text());
  const usIpa = cleanText(entry.find('.webtop .phons_n_am .phon').first().text());
  const ukMp3 = toAbsUrl(
    OXFORD_BASE_URL,
    entry.find('.webtop .phons_br .sound').first().attr('data-src-mp3'),
  );
  const ukOgg = toAbsUrl(
    OXFORD_BASE_URL,
    entry.find('.webtop .phons_br .sound').first().attr('data-src-ogg'),
  );
  const usMp3 = toAbsUrl(
    OXFORD_BASE_URL,
    entry.find('.webtop .phons_n_am .sound').first().attr('data-src-mp3'),
  );
  const usOgg = toAbsUrl(
    OXFORD_BASE_URL,
    entry.find('.webtop .phons_n_am .sound').first().attr('data-src-ogg'),
  );

  const senses = [];
  entry
    .find('ol.sense_single > li.sense, ol.senses_multiple > li.sense, span.shcut-g > li.sense')
    .each((idx, el) => {
      const senseEl = $(el);
      const sOx3000 = senseEl.attr('data-ox3000');
      const sOx5000 = senseEl.attr('data-ox5000');
      const sCefr =
        (senseEl.attr('data-cefr') || sOx3000 || sOx5000 || baseItem.cefr || '').toUpperCase() ||
        null;

      const examples = [];
      senseEl.find('> ul.examples > li').each((_, exEl) => {
        const liEx = $(exEl);
        const pattern = cleanText(liEx.find('.cf').first().text());
        const text = cleanText(liEx.find('.x').first().text()) || cleanText(liEx.text());
        if (text) {
          examples.push({ pattern, text });
        }
      });

      const definition = cleanText(senseEl.find('> .def').first().text());
      if (definition) {
        senses.push({
          index: idx + 1,
          cefr: sCefr,
          oxford_list: sOx3000 ? 'Oxford 3000' : sOx5000 ? 'Oxford 5000' : baseItem.oxford_list,
          grammar: cleanText(senseEl.find('> .grammar').first().text()),
          labels: cleanText(senseEl.find('> .labels').first().text()),
          definition,
          examples,
        });
      }
    });

  const extraExamples = entry
    .find('.unbox[unbox="extra_examples"] ul.examples > li')
    .map((_, li) => cleanText($(li).text()))
    .get()
    .filter(Boolean);

  const wordOrigin = cleanText(entry.find('.unbox[unbox="wordorigin"] .body').first().text());

  const wordFamily = entry
    .find('.unbox[unbox="wordfamily"] .p')
    .map((_, p) => cleanText($(p).text()))
    .get()
    .filter(Boolean);

  const relatedEntries = $('#relatedentries ul li a')
    .map((_, a) => cleanText($(a).text()))
    .get()
    .filter(Boolean);

  return {
    id: baseItem.id,
    word: cleanText(entry.find('.webtop h1.headword').first().text()) || baseItem.word,
    pos: cleanText(entry.find('.webtop .pos').first().text()) || baseItem.pos,
    cefr: baseItem.cefr,
    oxford_list: baseItem.oxford_list,
    detail_url: baseItem.detail_url,
    pronunciation: {
      uk: {
        ipa: ukIpa,
        mp3: ukMp3 || baseItem.pronunciation.uk.mp3,
        ogg: ukOgg || baseItem.pronunciation.uk.ogg,
      },
      us: {
        ipa: usIpa,
        mp3: usMp3 || baseItem.pronunciation.us.mp3,
        ogg: usOgg || baseItem.pronunciation.us.ogg,
      },
    },
    senses,
    extra_examples: extraExamples,
    word_origin: wordOrigin,
    word_family: wordFamily,
    related_entries: relatedEntries,
  };
}

async function main() {
  await fs.mkdir(OUTPUT_DIR, { recursive: true });

  // 1. Tải danh sách Oxford 3000-5000 (dùng lại file index nếu đã tải rồi)
  let wordList;
  try {
    const cachedIndex = await fs.readFile(INDEX_FILE, 'utf-8');
    wordList = JSON.parse(cachedIndex);
    console.log(`Đã nạp danh sách có sẵn (${wordList.length} mục từ) từ ${INDEX_FILE}`);
  } catch {
    console.log(`Đang tải danh sách từ ${OXFORD_WORDLIST_URL}...`);
    const listHtml = await fetchHtml(OXFORD_WORDLIST_URL, OXFORD_WORDLIST_URL);
    if (!listHtml) throw new Error('Không thể tải trang danh sách Oxford 3000-5000');

    wordList = parseWordList(listHtml);
    await fs.writeFile(INDEX_FILE, JSON.stringify(wordList, null, 2), 'utf-8');
    console.log(`Đã lưu danh sách gốc (${wordList.length} mục từ) -> ${INDEX_FILE}`);
  }

  // 2. Nạp checkpoint cũ nếu lần chạy trước bị dừng giữa chừng
  const completedMap = new Map();
  try {
    const existingRaw = await fs.readFile(FULL_FILE, 'utf-8');
    for (const item of JSON.parse(existingRaw)) {
      completedMap.set(item.id, item);
    }
    console.log(`Tiếp tục từ checkpoint: đã xong ${completedMap.size}/${wordList.length} từ.`);
  } catch {
    // Chạy mới từ đầu
  }

  const htmlCache = new Map();
  const pendingItems = wordList.filter((item) => !completedMap.has(item.id));
  const { concurrency, batchDelayMs, checkpointEvery } = CRAWL_CONFIG;

  for (let i = 0; i < pendingItems.length; i += concurrency) {
    const batch = pendingItems.slice(i, i + concurrency);

    const results = await Promise.all(
      batch.map(async (item) => {
        if (!item.detail_url) return parseWordDetail('', item);

        let html = htmlCache.get(item.detail_url);
        if (!html) {
          html = await fetchHtml(item.detail_url, OXFORD_WORDLIST_URL);
          if (html) htmlCache.set(item.detail_url, html);
        }

        return parseWordDetail(html || '', item);
      }),
    );

    for (const res of results) {
      completedMap.set(res.id, res);
    }

    if (completedMap.size % checkpointEvery === 0 || i + concurrency >= pendingItems.length) {
      const ordered = wordList.map((w) => completedMap.get(w.id)).filter(Boolean);
      await fs.writeFile(FULL_FILE, JSON.stringify(ordered, null, 2), 'utf-8');
      console.log(`Tiến độ: ${completedMap.size}/${wordList.length} từ đã lưu...`);
    }

    if (i + concurrency < pendingItems.length) {
      await sleep(batchDelayMs);
    }
  }

  console.log(`Hoàn tất! Dữ liệu đầy đủ lưu tại: ${FULL_FILE}`);
}

main();
