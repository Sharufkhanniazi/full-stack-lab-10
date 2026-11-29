import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { randomBytes, randomUUID, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { AuthenticatedUser } from '../common/decorators/current-user.decorator';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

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
  private readonly users = new Map<string, UserRecord>();
  private readonly sessions = new Map<string, AuthenticatedUser>();

  async register(input: RegisterDto) {
    const email = input.email.trim().toLowerCase();
    if (this.users.has(email)) throw new ConflictException('An account with this email already exists');
    const salt = randomBytes(16).toString('hex');
    const passwordHash = (await scrypt(input.password, salt, 64) as Buffer).toString('hex');
    const user: UserRecord = {
      id: randomUUID(), role: 'customer', firstName: input.firstName.trim(),
      lastName: input.lastName.trim(), email, phone: input.phone?.trim(), salt, passwordHash,
    };
    this.users.set(email, user);
    return this.createSession(user);
  }

  async login(input: LoginDto) {
    const user = this.users.get(input.email.trim().toLowerCase());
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
