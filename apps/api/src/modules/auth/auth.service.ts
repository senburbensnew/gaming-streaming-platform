import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../../config/prisma';
import { env } from '../../config/env';
import { AppError } from '../../middleware/error.middleware';

function signAccessToken(userId: string, username: string): string {
  return jwt.sign({ sub: userId, username }, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  });
}

function signRefreshToken(userId: string): string {
  return jwt.sign({ sub: userId }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  });
}

async function storeRefreshToken(token: string, userId: string): Promise<void> {
  const decoded = jwt.decode(token) as { exp?: number };
  const expiresAt = decoded.exp ? new Date(decoded.exp * 1000) : new Date(Date.now() + 7 * 86400 * 1000);
  await prisma.refreshToken.create({ data: { token, userId, expiresAt } });
}

function formatUser(user: { id: string; username: string; email: string; displayName: string | null; avatarUrl: string | null; bio: string | null; chatColor: string; createdAt: Date }) {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    displayName: user.displayName,
    avatarUrl: user.avatarUrl,
    bio: user.bio,
    chatColor: user.chatColor,
    createdAt: user.createdAt.toISOString(),
  };
}

export async function register(username: string, email: string, password: string) {
  const existing = await prisma.user.findFirst({
    where: { OR: [{ email }, { username }] },
  });
  if (existing) {
    if (existing.email === email) throw new AppError(409, 'Email already in use');
    throw new AppError(409, 'Username already taken');
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await prisma.$transaction(async (tx) => {
    const created = await tx.user.create({
      data: { username, email, passwordHash },
    });
    await tx.stream.create({ data: { userId: created.id } });
    return created;
  });

  const accessToken = signAccessToken(user.id, user.username);
  const refreshToken = signRefreshToken(user.id);
  await storeRefreshToken(refreshToken, user.id);

  return { user: formatUser(user), accessToken, refreshToken };
}

export async function login(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw new AppError(401, 'Invalid email or password');

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) throw new AppError(401, 'Invalid email or password');

  const accessToken = signAccessToken(user.id, user.username);
  const refreshToken = signRefreshToken(user.id);
  await storeRefreshToken(refreshToken, user.id);

  return { user: formatUser(user), accessToken, refreshToken };
}

export async function refresh(token: string) {
  let payload: { sub: string };
  try {
    payload = jwt.verify(token, env.JWT_REFRESH_SECRET) as { sub: string };
  } catch {
    throw new AppError(401, 'Invalid or expired refresh token');
  }

  const stored = await prisma.refreshToken.findUnique({ where: { token } });
  if (!stored || stored.revoked || stored.expiresAt < new Date()) {
    throw new AppError(401, 'Refresh token has been revoked or expired');
  }

  const user = await prisma.user.findUnique({ where: { id: payload.sub } });
  if (!user) throw new AppError(401, 'User not found');

  await prisma.refreshToken.update({ where: { id: stored.id }, data: { revoked: true } });

  const accessToken = signAccessToken(user.id, user.username);
  const newRefreshToken = signRefreshToken(user.id);
  await storeRefreshToken(newRefreshToken, user.id);

  return { accessToken, refreshToken: newRefreshToken };
}

export async function logout(token: string): Promise<void> {
  await prisma.refreshToken.updateMany({
    where: { token },
    data: { revoked: true },
  });
}

export async function getMe(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new AppError(404, 'User not found');
  return formatUser(user);
}
