import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';

describe('UsersService', () => {
  let service: UsersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [UsersService],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  describe('create', () => {
    it('creates a user and returns it with generated id', () => {
      const user = service.create({
        name: 'Alice',
        email: 'alice@test.com',
        age: 30,
      });

      expect(user.id).toBeDefined();
      expect(user.name).toBe('Alice');
      expect(user.email).toBe('alice@test.com');
      expect(user.createdAt).toBeInstanceOf(Date);
    });

    it('throws ConflictException when email already in use', () => {
      service.create({ name: 'Alice', email: 'alice@test.com', age: 30 });
      expect(() =>
        service.create({ name: 'Bob', email: 'alice@test.com', age: 25 }),
      ).toThrow(ConflictException);
    });
  });

  describe('findAll', () => {
    it('returns empty array initially', () => {
      expect(service.findAll()).toEqual([]);
    });

    it('returns all created users', () => {
      service.create({ name: 'Alice', email: 'a@test.com', age: 30 });
      service.create({ name: 'Bob', email: 'b@test.com', age: 25 });
      expect(service.findAll()).toHaveLength(2);
    });
  });

  describe('findOne', () => {
    it('returns a user by id', () => {
      const created = service.create({
        name: 'Alice',
        email: 'a@test.com',
        age: 30,
      });
      const found = service.findOne(created.id);
      expect(found).toEqual(created);
    });

    it('throws NotFoundException for unknown id', () => {
      expect(() =>
        service.findOne('00000000-0000-0000-0000-000000000000'),
      ).toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('updates only provided fields', () => {
      const user = service.create({
        name: 'Alice',
        email: 'a@test.com',
        age: 30,
      });
      const updated = service.update(user.id, { name: 'Alice Updated' });

      expect(updated.name).toBe('Alice Updated');
      expect(updated.email).toBe('a@test.com'); // unchanged
      expect(updated.updatedAt.getTime()).toBeGreaterThanOrEqual(
        user.updatedAt.getTime(),
      );
    });

    it('throws ConflictException when updating to an existing email', () => {
      service.create({ name: 'Alice', email: 'a@test.com', age: 30 });
      const bob = service.create({ name: 'Bob', email: 'b@test.com', age: 25 });

      expect(() => service.update(bob.id, { email: 'a@test.com' })).toThrow(
        ConflictException,
      );
    });
  });

  describe('remove', () => {
    it('removes a user by id', () => {
      const user = service.create({
        name: 'Alice',
        email: 'a@test.com',
        age: 30,
      });
      service.remove(user.id);
      expect(service.findAll()).toHaveLength(0);
    });

    it('throws NotFoundException when removing unknown id', () => {
      expect(() =>
        service.remove('00000000-0000-0000-0000-000000000000'),
      ).toThrow(NotFoundException);
    });
  });
});
