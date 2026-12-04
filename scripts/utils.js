const os = require('os');
const path = require('path');
const { execSync } = require('child_process');
const knex = require('knex')({ client: 'mysql2' });

const resolvePath = (p) => {
  if (!p) return '';
  if (p.startsWith('~')) {
    return path.join(os.homedir(), p.slice(1));
  }
  return path.resolve(p);
};

const runCmd = (cmd, inputData = null) => {
  try {
    const options = { stdio: inputData ? ['pipe', 'inherit', 'inherit'] : 'inherit' };
    if (inputData) options.input = inputData;
    return execSync(cmd, options);
  } catch (error) {
    console.error(`\n❌ Lỗi khi chạy lệnh: ${cmd}`);
    process.exit(1);
  }
};

const runCmdSilent = (cmd) => {
  try {
    return execSync(cmd, { stdio: 'pipe' }).toString();
  } catch (error) {
    return null;
  }
};

const rootDir = path.resolve(__dirname, '../');

// Chuyển thành null nếu như gặp rỗng
const clean = (value) => {
  if (value === undefined || value === null) return null;
  const normalized = String(value).trim();
  return normalized === '' ? null : normalized;
};

// Xây INSERT SQL hỗ trợ sinh insert theo order
function buildInsert(table, columns, rows) {
  const header = knex
    .raw(`INSERT INTO ?? (${columns.map(() => '??').join(', ')}) VALUES`, [table, ...columns])
    .toString();

  const placeholders = `(${columns.map(() => '?').join(', ')})`;
  const values = rows.map((row) =>
    knex
      .raw(
        placeholders,
        columns.map((column) => row[column] ?? null),
      )
      .toString(),
  );

  return `${header}\n  ${values.join(',\n  ')};`;
}

function createTranslator() {
  const key = process.env.AZURE_TRANSLATOR_KEY;
  const region = process.env.AZURE_TRANSLATOR_REGION;
  const endpoint = process.env.AZURE_TRANSLATOR_ENDPOINT;

  if (!key || !region) {
    throw new Error('Thiếu cấu hình cho AZURE_TRANSLATOR');
  }

  const TextTranslationClient = require('@azure-rest/ai-translation-text').default;
  return TextTranslationClient(endpoint, { key, region });
}

async function translateTexts(client, texts) {
  if (texts.length === 0) return [];

  const { isUnexpected } = require('@azure-rest/ai-translation-text');
  const response = await client.path('/translate').post({
    body: {
      inputs: texts.map((text) => ({
        text,
        language: 'en',
        targets: [{ language: 'vi' }],
      })),
    },
  });

  if (isUnexpected(response)) {
    throw new Error(`Azure Translator lỗi: ${JSON.stringify(response.body.error)}`);
  }

  return response.body.value.map((item) => item.translations?.[0]?.text?.trim() || '');
}

function formatCapitalText(str) {
  const trimmed = str?.trim() ?? '';
  return trimmed ? trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase() : '';
}

async function translateWord(client, wordOrWords) {
  const isBatch = Array.isArray(wordOrWords);
  const translations = await translateTexts(client, isBatch ? wordOrWords : [wordOrWords]);
  return isBatch ? translations : translations[0];
}

async function translateSentence(client, sentenceOrSentences) {
  const isBatch = Array.isArray(sentenceOrSentences);
  const translations = await translateTexts(
    client,
    isBatch ? sentenceOrSentences : [sentenceOrSentences],
  );
  return isBatch ? translations : translations[0];
}

module.exports = {
  rootDir,
  resolvePath,
  runCmd,
  runCmdSilent,
  createTranslator,
  translateWord,
  translateSentence,
  formatCapitalText,
  clean,
  buildInsert,
};
