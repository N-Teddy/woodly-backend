import { ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { type EntityManager, Repository } from 'typeorm';
import { User } from './user.entity.js';

@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private readonly users: Repository<User>) {}

  findByEmail(email: string): Promise<User | null> {
    return this.users.findOneBy({ email });
  }

  async create(
    user: Pick<User, 'firstName' | 'lastName' | 'email' | 'phone' | 'password' | 'userType'>,
  ): Promise<void> {
    await this.users.insert(user);
  }

  isAdmin(userId: number): Promise<boolean> {
    return this.users.existsBy({ userId, userType: 'admin' });
  }

  async assertOwnerOrAdmin(userId: number, ownerId: number, message: string): Promise<void> {
    if (userId !== ownerId && !(await this.isAdmin(userId))) {
      throw new ForbiddenException(message);
    }
  }

  /**
   * Make the cart changes and checkouts of one user run one after the other.
   * Call it first in the transaction.
   */
  async lock(manager: EntityManager, userId: number): Promise<void> {
    const user = await manager.findOne(User, {
      where: { userId },
      lock: { mode: 'for_no_key_update' },
    });
    if (!user) {
      throw new UnauthorizedException('This account no longer exists.');
    }
  }
}
