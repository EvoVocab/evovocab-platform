const fs = require('fs');
const path = require('path');
const knex = require('knex')({ client: 'mysql2' });
const { rootDir, clean, buildInsert } = require('../../utils');

// input json data
const inputPath = path.resolve(rootDir, 'data/normalized/vocab_normalized.json');
// output sql script
const outputPath = path.resolve(rootDir, 'data/sql/script/vocab_script.sql');

const vocabTable = 'vocabularies';
const familyTable = 'word_families';
const FK_COLUMN = 'word_family_id';

const vocabColumns = [
  'word',
  'meaning_vi',
  'definition_en',
  'part_of_speech',
  'ipa_uk',
  'ipa_us',
  'example_vi',
  'example_en',
  'cefr_level',
  'created_at',
  'updated_at',
  'deleted_at',
  FK_COLUMN,
];

function main() {
  const items = JSON.parse(fs.readFileSync(inputPath, 'utf8'));
  if (!Array.isArray(items)) throw new Error('Parse từ JSON thất bại');

  // Lấy ra tất cả các word family không rỗng, không trùng
  const roots = [...new Set(items.map((it) => clean(it.root_word)).filter(Boolean))];

  // Thu thập vocabularies
  const vocabRows = items.map((it) => {
    const row = {};
    for (const col of vocabColumns) row[col] = it[col];

    row.created_at = knex.fn.now();
    row.updated_at = knex.fn.now();
    row.deleted_at = null;

    const root = clean(it.root_word);
    row[FK_COLUMN] = root
      ? knex.raw('(SELECT id FROM ?? WHERE root_word = ?)', [familyTable, root])
      : null;
    return row;
  });

  const statements = [];

  if (roots.length > 0) {
    statements.push(
      buildInsert(
        familyTable,
        ['root_word'],
        roots.map((root_word) => ({ root_word })),
      ),
    );
  }

  if (vocabRows.length > 0) {
    statements.push(buildInsert(vocabTable, vocabColumns, vocabRows));
  }

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, statements.join('\n\n') + '\n', 'utf8');

  console.log(
    `Done: ${roots.length} word_family, ${vocabRows.length} vocabularies -> ${outputPath}`,
  );
}

main();
