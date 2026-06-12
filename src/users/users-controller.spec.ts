import { Test } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { UserEntity } from './user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { UpdateUserDto } from './dto/update-user.dto';

const FIXED_UUID = '123e4567-e89b-12d3-a456-426614174000';

function makeUser(overrides: Partial<UserEntity> = {}): UserEntity {
  const now = new Date('2024-01-01T00:00:00.000Z');
  return {
    id: FIXED_UUID,
    name: 'Alice',
    email: 'alice@test.com',
    age: 30,
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

describe('UsersController', () => {
  let usersController: UsersController;
  let usersService: UsersService;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [UsersService],
    }).compile();

    usersService = moduleRef.get<UsersService>(UsersService);
    usersController = moduleRef.get<UsersController>(UsersController);
  });

  afterEach(() => jest.restoreAllMocks());

  describe('create', () => {
    const dto: CreateUserDto = {
      name: 'Alice',
      email: 'alice@test.com',
      age: 30,
    };

    it('should return the created user', () => {
      const user = makeUser();
      usersService.create = jest.fn().mockReturnValue(user);

      expect(usersController.create(dto)).toEqual(user);
    });

    it('should call usersService.create with the dto', () => {
      const createMock = jest.fn().mockReturnValue(makeUser());
      usersService.create = createMock;

      usersController.create(dto);

      expect(createMock).toHaveBeenCalledWith(dto);
      expect(createMock).toHaveBeenCalledTimes(1);
    });

    it('should propagate ConflictException when email is already taken', () => {
      usersService.create = jest.fn().mockImplementation(() => {
        throw new ConflictException(`Email "${dto.email}" is already in use`);
      });

      expect(() => usersController.create(dto)).toThrow(ConflictException);
    });
  });

  describe('findAll', () => {
    it('should return an array of users', () => {
      const result: UserEntity[] = [makeUser()];
      const findAllMock = jest.fn().mockReturnValue(result);
      usersService.findAll = findAllMock;

      expect(usersController.findAll()).toEqual(result);
    });

    it('should return an empty array when no users exist', () => {
      const findAllMock = jest.fn().mockReturnValue([]);
      usersService.findAll = findAllMock;

      expect(usersController.findAll()).toEqual([]);
    });

    it('should call usersService.findAll once with no arguments', () => {
      const findAllMock = jest.fn().mockReturnValue([]);
      usersService.findAll = findAllMock;

      usersController.findAll();

      expect(findAllMock).toHaveBeenCalledTimes(1);
      expect(findAllMock).toHaveBeenCalledWith();
    });
  });

  describe('findOne', () => {
    it('should return the matching user', () => {
      const user = makeUser();
      usersService.findOne = jest.fn().mockReturnValue(user);

      expect(usersController.findOne(FIXED_UUID)).toEqual(user);
    });

    it('should call usersService.findOne with the correct id', () => {
      const findOneMock = jest.fn().mockReturnValue(makeUser());
      usersService.findOne = findOneMock;

      usersController.findOne(FIXED_UUID);

      expect(findOneMock).toHaveBeenCalledWith(FIXED_UUID);
    });

    it('should propagate NotFoundException when user does not exist', () => {
      usersService.findOne = jest.fn().mockImplementation(() => {
        throw new NotFoundException(
          `UserEntity with id "${FIXED_UUID}" not found`,
        );
      });

      expect(() => usersController.findOne(FIXED_UUID)).toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    const dto: UpdateUserDto = { name: 'Alice Updated' };

    it('should return the updated user', () => {
      const updated = makeUser({ name: 'Alice Updated' });
      usersService.update = jest.fn().mockReturnValue(updated);

      expect(usersController.update(FIXED_UUID, dto)).toEqual(updated);
    });

    it('should call usersService.update with the id and dto', () => {
      const updateMock = jest.fn().mockReturnValue(makeUser());
      usersService.update = updateMock;

      usersController.update(FIXED_UUID, dto);

      expect(updateMock).toHaveBeenCalledWith(FIXED_UUID, dto);
      expect(updateMock).toHaveBeenCalledTimes(1);
    });

    it('should propagate NotFoundException when user does not exist', () => {
      usersService.update = jest.fn().mockImplementation(() => {
        throw new NotFoundException(
          `UserEntity with id "${FIXED_UUID}" not found`,
        );
      });

      expect(() => usersController.update(FIXED_UUID, dto)).toThrow(
        NotFoundException,
      );
    });

    it('should propagate ConflictException when new email is already taken', () => {
      usersService.update = jest.fn().mockImplementation(() => {
        throw new ConflictException('Email already in use');
      });

      expect(() =>
        usersController.update(FIXED_UUID, { email: 'taken@test.com' }),
      ).toThrow(ConflictException);
    });
  });

  describe('remove', () => {
    it('should return undefined (204 No Content)', () => {
      usersService.remove = jest.fn().mockReturnValue(undefined);

      expect(usersController.remove(FIXED_UUID)).toBeUndefined();
    });

    it('should call usersService.remove with the correct id', () => {
      const removeMock = jest.fn().mockReturnValue(undefined);
      usersService.remove = removeMock;

      usersController.remove(FIXED_UUID);

      expect(removeMock).toHaveBeenCalledWith(FIXED_UUID);
      expect(removeMock).toHaveBeenCalledTimes(1);
    });

    it('should propagate NotFoundException when user does not exist', () => {
      usersService.remove = jest.fn().mockImplementation(() => {
        throw new NotFoundException(
          `UserEntity with id "${FIXED_UUID}" not found`,
        );
      });

      expect(() => usersController.remove(FIXED_UUID)).toThrow(
        NotFoundException,
      );
    });
  });
});
