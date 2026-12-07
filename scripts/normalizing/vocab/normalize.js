const fs = require('fs');
const path = require('path');
const {
  rootDir,
  createTranslator,
  translateWord,
  translateSentence,
  formatCapitalText,
} = require('../../utils');
require('dotenv').config({ path: path.resolve(rootDir, '.env') });
// constant size
const MAX_DEFINITION_SIZE = 500;
const MAX_EXAMPLE_SIZE = 200;
const MAX_IPA_SIZE = 60;
const MAX_VIETNAMESE_EXAMPLE_SIZE = 255;
const MAX_VIETNAMESE_MEANING_SIZE = 255;

// constant regex
const ROOT_WORD_REGEX = /^[a-z'-]{1,45}$/i;
const WHITESPACE_REGEX = /\s+/;
const ALLOWED_CEFR_LEVEL = /^(A1|A2|B1|B2|C1|C2)$/i;

// Số từ mỗi lần chạy file
const BATCH_SIZE = 50;

// Các POS cho phép.
const ALLOWED_PARTS_OF_SPEECH = new Set([
  'noun',
  'verb',
  'adjective',
  'adverb',
  'pronoun',
  'preposition',
  'conjunction',
  'determiner',
  'modal verb',
  'auxiliary verb',
  'number',
]);

// input raw data
const inputPath = path.resolve(rootDir, 'data/raw/oxford-5000-full.json');
// output normalized data
const outputPath = path.resolve(rootDir, 'data/normalized/vocab-normalized.json');

function getFirstValidSense(senses, word) {
  if (!Array.isArray(senses)) return null;

  // Dùng find tìm trong senses bấ kì sense nào có definition phù hợp với điều kiện
  return (
    senses.find((sense) => {
      const definition = sense.definition;
      return (
        definition.length <= MAX_DEFINITION_SIZE &&
        !definition.toLowerCase().includes(word.toLowerCase())
      );
    }) || null
  );
}

function getExample(sense) {
  if (!Array.isArray(sense?.examples)) return '';
  const examples = sense.examples;
  const usableExamples = examples.filter(
    (example) => example.text.trim().length <= MAX_EXAMPLE_SIZE,
  );

  // Ưu tiên pattern null nếu không có thì lấy thằng đầu tiên
  // Chuẩn hóa hoa đầu khi get
  return formatCapitalText(
    usableExamples.find((example) => example.pattern === null)?.text || usableExamples[0]?.text,
  );
}

function getRootWord(rawItem) {
  if (!Array.isArray(rawItem?.word_family) || rawItem.word_family.length === 0) {
    return '';
  }

  const firstEntry = rawItem.word_family[0];
  const familyWord = typeof firstEntry === 'string' ? firstEntry : '';
  const rootWord = familyWord.trim().split(WHITESPACE_REGEX)[0] || '';

  return ROOT_WORD_REGEX.test(rootWord) ? rootWord : '';
}

function prepareCandidate(rawItem) {
  const word = rawItem.word;
  if (!ROOT_WORD_REGEX.test(word)) return null;

  const partOfSpeech = rawItem.pos;
  if (!ALLOWED_PARTS_OF_SPEECH.has(partOfSpeech)) return null;

  const sense = getFirstValidSense(rawItem.senses, word);
  if (!sense) return null;

  const ipaUk = rawItem.pronunciation?.uk?.ipa?.trim() || '';
  const ipaUs = rawItem.pronunciation?.us?.ipa?.trim() || '';
  if (ipaUk.length > MAX_IPA_SIZE || ipaUs.length > MAX_IPA_SIZE) return null;

  const cefrLevel = (sense.cefr || rawItem.cefr || '').trim();
  if (!ALLOWED_CEFR_LEVEL.test(cefrLevel)) return null;

  const exampleEn = getExample(sense);
  if (!exampleEn) return null;

  return {
    word,
    root_word: getRootWord(rawItem),
    definition_en: sense.definition.trim(),
    part_of_speech: partOfSpeech,
    ipa_uk: ipaUk,
    ipa_us: ipaUs,
    example_en: exampleEn,
    cefr_level: cefrLevel.toUpperCase(),
  };
}

async function main() {
  if (!fs.existsSync(inputPath)) {
    throw new Error(`Không tìm thấy raw vocab: ${inputPath}`);
  }

  const rawData = JSON.parse(fs.readFileSync(inputPath, 'utf8')); // parse ra mảng
  if (!Array.isArray(rawData)) {
    throw new Error('Parsing có vấn đề!');
  }

  const seenWords = new Set();
  // Lưu các từ vựng đã chuẩn hóa
  const candidates = [];

  for (const rawItem of rawData) {
    // Kiểm tra trường dữ liệu nếu hợp lệ thì được xem là 1 từ vưng hợp lệ để vào candidates
    const candidate = prepareCandidate(rawItem);
    if (!candidate) continue;

    // Với seenWords dùng set để check từ trùng với O(1)
    const wordKey = candidate.word.toLowerCase();
    if (seenWords.has(wordKey)) continue;

    seenWords.add(wordKey);
    candidates.push(candidate);
    if (candidates.length === BATCH_SIZE) break;
  }

  if (candidates.length === 0) {
    throw new Error('Không có từ hợp lệ nào trong raw data để chuẩn hóa.');
  }

  const translator = createTranslator();
  const [wordTranslations, sentenceTranslations] = await Promise.all([
    translateWord(
      translator,
      candidates.map((candidate) => candidate.word),
    ),
    translateSentence(
      translator,
      candidates.map((candidate) => candidate.example_en),
    ),
  ]);

  const translatedItems = candidates.map((candidate, index) => {
    // Đôi khi dịch từ bị bất đồng lúc thì viết hoa chữ đầu lúc thì không
    // Quy tắc: nghĩa luôn viết thường còn example luôn hoa phần đầu
    const meaningVi = wordTranslations[index].trim().toLowerCase();
    const exampleVi = formatCapitalText(sentenceTranslations[index]);

    return {
      word: candidate.word,
      meaning_vi: meaningVi,
      definition_en: candidate.definition_en,
      part_of_speech: candidate.part_of_speech,
      ipa_uk: candidate.ipa_uk,
      ipa_us: candidate.ipa_us,
      example_vi: exampleVi,
      example_en: candidate.example_en,
      cefr_level: candidate.cefr_level,
      root_word: candidate.root_word,
    };
  });

  // Kiểm tra xem sau dịch có bị vi phạm size không? Nếu lỗi dịch thì xóa từ đó khỏi output
  const isValidTranslation = (item) =>
    item.meaning_vi &&
    item.meaning_vi.length <= MAX_VIETNAMESE_MEANING_SIZE &&
    item.example_vi &&
    item.example_vi.length <= MAX_VIETNAMESE_EXAMPLE_SIZE;

  const normalizedItems = translatedItems
    .filter(isValidTranslation)
    .map((item, index) => ({ id: index + 1, ...item }));

  // Lấy lại các từ bị invalid sau dịch thuật để audit
  const skippedItems = translatedItems.filter((item) => !isValidTranslation(item));
  if (skippedItems.length > 0) {
    console.log(
      `Đã bỏ ${skippedItems.length} từ do bản dịch trống hoặc vượt 255 ký tự: ${skippedItems
        .map((item) => item.word)
        .join(', ')}`,
    );
  }

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, JSON.stringify(normalizedItems, null, 2), 'utf8');
  console.log(`Đã chuẩn hóa ${normalizedItems.length} từ.`);
  console.log(`File kết quả tại: ${outputPath}`);
}

main().catch((error) => {
  console.error('Lỗi chuẩn hóa từ vựng:', error.message);
  process.exitCode = 1;
});
