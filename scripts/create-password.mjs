import { createInterface } from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import bcrypt from 'bcryptjs';

const DEFAULT_ROUNDS = 10;

function parseRounds(rawValue) {
  if (!rawValue || rawValue.trim() === '') {
    return DEFAULT_ROUNDS;
  }

  const rounds = Number(rawValue.trim());
  if (!Number.isInteger(rounds) || rounds < 4 || rounds > 31) {
    console.error('Lỗi: Số rounds phải là số nguyên từ 4 đến 31.');
    process.exit(1);
  }

  return rounds;
}

async function resolveInputs() {
  const argPassword = process.argv[2];
  const argRounds = process.argv[3];

  if (argPassword !== undefined) {
    const password = argPassword.trim();
    if (!password) {
      console.error('Lỗi: Mật khẩu không được để trống.');
      process.exit(1);
    }
    return { password, rounds: parseRounds(argRounds) };
  }

  const rl = createInterface({ input, output });
  try {
    const password = (await rl.question('Nhập mật khẩu: ')).trim();
    if (!password) {
      console.error('Lỗi: Mật khẩu không được để trống.');
      process.exit(1);
    }

    const confirmPassword = (await rl.question('Xác nhận mật khẩu: ')).trim();
    if (password !== confirmPassword) {
      console.error('Lỗi: Mật khẩu xác nhận không khớp.');
      process.exit(1);
    }

    const rawRounds = await rl.question(`Nhập số rounds (mặc định ${DEFAULT_ROUNDS}): `);
    return { password, rounds: parseRounds(rawRounds) };
  } finally {
    rl.close();
  }
}

const { password, rounds } = await resolveInputs();

const rawHash = (await bcrypt.hash(password, rounds)).replace(/^\$2a\$/, '$2b$');
const envHash = rawHash.replaceAll('$', () => '$$');

console.log(`\n--- Hash password with Bcrypt (2B-${rounds}) ---`);
console.log(`Raw : ${rawHash}`);
console.log(`.env: ${envHash}\n`);
