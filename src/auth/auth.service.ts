import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { randomBytes, randomUUID, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { AuthenticatedUser } from '../common/decorators/current-user.decorator';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { DatabaseService } from '../database/database.service';

const scrypt = promisify(scryptCallback);
interface UserRecord extends AuthenticatedUser {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  salt: string;
  passwordHash: string;
}

@Injectable()
export class AuthService {
  private readonly sessions = new Map<string, AuthenticatedUser>();

  constructor(private readonly database: DatabaseService) {}

  async register(input: RegisterDto) {
    const email = input.email.trim().toLowerCase();
    const salt = randomBytes(16).toString('hex');
    const passwordHash = (await scrypt(input.password, salt, 64) as Buffer).toString('hex');
    let result;
    try {
      result = await this.database.query<UserRecord & { first_name: string; last_name: string; password_hash: string }>(
        `INSERT INTO users (id, first_name, last_name, email, phone, salt, password_hash)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING id, role, first_name, last_name, email, phone, salt, password_hash`,
        [randomUUID(), input.firstName.trim(), input.lastName.trim(), email, input.phone?.trim() || null, salt, passwordHash],
      );
    } catch (error) {
      if ((error as { code?: string }).code === '23505') {
        throw new ConflictException('An account with this email already exists');
      }
      throw error;
    }
    const row = result.rows[0];
    const user: UserRecord = {
      id: row.id, role: row.role, firstName: row.first_name, lastName: row.last_name,
      email: row.email, phone: row.phone ?? undefined, salt: row.salt, passwordHash: row.password_hash,
    };
    return this.createSession(user);
  }

  async login(input: LoginDto) {
    const result = await this.database.query<{
      id: string; role: string; first_name: string; last_name: string; email: string;
      phone: string | null; salt: string; password_hash: string;
    }>(
      `SELECT id, role, first_name, last_name, email, phone, salt, password_hash
       FROM users WHERE email = $1`,
      [input.email.trim().toLowerCase()],
    );
    const row = result.rows[0];
    const user: UserRecord | undefined = row && {
      id: row.id, role: row.role, firstName: row.first_name, lastName: row.last_name,
      email: row.email, phone: row.phone ?? undefined, salt: row.salt, passwordHash: row.password_hash,
    };
    if (!user) throw new UnauthorizedException('Email or password is incorrect');
    const candidate = await scrypt(input.password, user.salt, 64) as Buffer;
    const stored = Buffer.from(user.passwordHash, 'hex');
    if (candidate.length !== stored.length || !timingSafeEqual(candidate, stored)) {
      throw new UnauthorizedException('Email or password is incorrect');
    }
    return this.createSession(user);
  }

  validateToken(token: string): AuthenticatedUser | undefined {
    return this.sessions.get(token);
  }

  private createSession(user: UserRecord) {
    const accessToken = randomBytes(32).toString('hex');
    const identity: AuthenticatedUser = { id: user.id, role: user.role };
    this.sessions.set(accessToken, identity);
    return {
      accessToken,
      user: { id: user.id, firstName: user.firstName, lastName: user.lastName, email: user.email, phone: user.phone, role: user.role },
    };
  }
}
