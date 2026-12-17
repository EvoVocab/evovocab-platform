const isDevelopment = (env: ImportMetaEnv) => env.DEV;
const isProduction = (env: ImportMetaEnv) => env.PROD;

function normalizeFullName(raw: string): string {
  return raw
    .normalize('NFC')
    .trim()
    .replace(/\s+/g, ' ')
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

function normalizeSearchKeyword(raw: string): string {
  return raw.slice(0, 100).trim().toLowerCase().normalize('NFC');
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

export { isDevelopment, isProduction, normalizeFullName, normalizeSearchKeyword, sleep };
