import bcrypt from 'bcryptjs';

const SALT_ROUNDS = 8;

function createSeedUsers() {
  return [
    {
      id: 'usr_1',
      name: 'João Silva',
      course: 'ADS • IFPE Campus Paulista',
      registration: '2026.1.0001',
      email: 'joao.silva@discente.ifpe.edu.br',
      passwordHash: bcrypt.hashSync('123456', SALT_ROUNDS),
    },
    {
      id: 'usr_2',
      name: 'Maria Santos',
      course: 'TSI • IFPE Campus Paulista',
      registration: '2026.1.0042',
      email: 'maria.santos@discente.ifpe.edu.br',
      passwordHash: bcrypt.hashSync('123456', SALT_ROUNDS),
    },
  ];
}

let users = createSeedUsers();
let nextUserSequence = 3;

export function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash: _ignored, ...safeUser } = user;
  return safeUser;
}

export function findUserByEmail(email) {
  const normalized = String(email || '').trim().toLowerCase();
  return users.find((user) => user.email === normalized) || null;
}

export function findUserById(id) {
  return users.find((user) => user.id === id) || null;
}

export function verifyPassword(user, plainPassword) {
  if (!user) return false;
  return bcrypt.compareSync(plainPassword, user.passwordHash);
}

export function createUser({ name, course, email, password }) {
  const normalizedEmail = String(email).trim().toLowerCase();
  if (findUserByEmail(normalizedEmail)) {
    const error = new Error('Já existe uma conta cadastrada com este e-mail.');
    error.status = 409;
    error.code = 'EMAIL_IN_USE';
    throw error;
  }

  const seq = nextUserSequence++;
  const newUser = {
    id: `usr_${seq}`,
    name: name.trim(),
    course: course.trim(),
    registration: `2026.1.${String(seq).padStart(4, '0')}`,
    email: normalizedEmail,
    passwordHash: bcrypt.hashSync(password, SALT_ROUNDS),
  };

  users.push(newUser);
  return sanitizeUser(newUser);
}

export function resetStoreForTests() {
  users = createSeedUsers();
  nextUserSequence = 3;
}
