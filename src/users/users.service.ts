import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserEntity } from './user.entity';

@Injectable()
export class UsersService {
  // In-memory store — replace with a repository later
  private readonly users: Map<string, UserEntity> = new Map();

  create(dto: CreateUserDto): UserEntity {
    const emailTaken = [...this.users.values()].some(
      (u) => u.email === dto.email,
    );
    if (emailTaken) {
      throw new ConflictException(`Email "${dto.email}" is already in use`);
    }

    const now = new Date();
    const user: UserEntity = {
      id: randomUUID(),
      ...dto,
      createdAt: now,
      updatedAt: now,
    };

    this.users.set(user.id, user);
    return user;
  }

  findAll(): UserEntity[] {
    return [...this.users.values()];
  }

  findOne(id: string): UserEntity {
    const user = this.users.get(id);
    if (!user) {
      throw new NotFoundException(`UserEntity with id "${id}" not found`);
    }
    return user;
  }

  update(id: string, dto: UpdateUserDto): UserEntity {
    const user = this.findOne(id); // throws if not found

    if (dto.email && dto.email !== user.email) {
      const emailTaken = [...this.users.values()].some(
        (u) => u.id !== id && u.email === dto.email,
      );
      if (emailTaken) {
        throw new ConflictException(`Email "${dto.email}" is already in use`);
      }
    }

    const updated: UserEntity = {
      ...user,
      ...dto,
      updatedAt: new Date(),
    };

    this.users.set(id, updated);
    return updated;
  }

  remove(id: string): void {
    this.findOne(id); // throws if not found
    this.users.delete(id);
  }
}
