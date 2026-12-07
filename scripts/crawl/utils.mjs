import { gotScraping } from 'got-scraping';
import { CRAWL_CONFIG, HEADER_GENERATOR_OPTIONS } from './static-web/config.mjs';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const toAbsUrl = (baseUrl, rawUrl) => {
  if (!rawUrl) return null;
  return rawUrl.startsWith('http') ? rawUrl : `${baseUrl}${rawUrl}`;
};

const cleanText = (str) => {
  if (!str) return null;
  const normalized = str.replace(/\s+/g, ' ').trim();
  return normalized || null;
};

async function fetchHtml(url, referer, retries = CRAWL_CONFIG.maxRetries) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const response = await gotScraping({
        url,
        throwHttpErrors: false,
        headerGeneratorOptions: HEADER_GENERATOR_OPTIONS,
        headers: {
          Referer: referer,
        },
      });

      if (response.statusCode === 429 || response.statusCode >= 500) {
        throw new Error(`HTTP ${response.statusCode}`);
      }

      if (response.statusCode !== 200) {
        console.warn(`[Bỏ qua] HTTP ${response.statusCode}: ${url}`);
        return null;
      }

      return response.body;
    } catch (err) {
      if (attempt === retries) {
        console.error(`[Lỗi hẳn sau ${retries} lần] ${url}: ${err.message}`);
        return null;
      }
      await sleep(1000 * attempt);
    }
  }

  return null;
}

export { fetchHtml, toAbsUrl, cleanText, sleep };
