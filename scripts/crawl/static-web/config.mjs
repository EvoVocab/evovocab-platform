const OXFORD_BASE_URL = 'https://www.oxfordlearnersdictionaries.com';
const OXFORD_WORDLIST_URL = `${OXFORD_BASE_URL}/wordlists/oxford3000-5000`;

const CRAWL_CONFIG = {
  concurrency: 5, // Số request chạy song song mỗi đợt
  batchDelayMs: 400, // Thời gian nghỉ giữa các đợt (ms)
  maxRetries: 3, // Số lần thử lại khi gặp lỗi mạng / 429 / 5xx
  checkpointEvery: 50, // Lưu file JSON sau mỗi 50 lần
};

const HEADER_GENERATOR_OPTIONS = {
  browsers: [
    {
      name: 'chrome',
      minVersion: 120,
    },
  ],
  devices: ['desktop'],
  locales: ['en-US'],
  operatingSystems: ['windows', 'linux'],
};

export { HEADER_GENERATOR_OPTIONS, CRAWL_CONFIG, OXFORD_BASE_URL, OXFORD_WORDLIST_URL };
