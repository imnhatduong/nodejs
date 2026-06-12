import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app/app.module';
import { User } from '../src/users/user.entity';

// These spin up the full NestJS application (no mocks) and fire real HTTP
// requests. They verify the complete stack: routing → ValidationPipe →
// ParseUUIDPipe → controller → service → response serialisation.

describe('UsersController (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = module.createNestApplication();

    // Mirror the same global config as main.ts
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    app.setGlobalPrefix('api/v1');

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const BASE = '/api/v1/users';

  async function createUser(overrides = {}) {
    const payload = {
      name: 'Alice',
      email: 'alice@test.com',
      age: 30,
      ...overrides,
    };
    const res = await request(app.getHttpServer()).post(BASE).send(payload);
    return res.body as {
      id: string;
      name: string;
      email: string;
      age: number;
      createdAt: string;
      updatedAt: string;
    };
  }

  describe('POST /users', () => {
    it('201 — creates and returns a user with generated id and timestamps', async () => {
      const res: {
        body: User;
      } = await request(app.getHttpServer())
        .post(BASE)
        .send({
          name: 'Alice',
          email: 'post-alice@test.com',
          age: 30,
        })
        .expect(201);

      expect(res.body.id).toBeDefined();
      expect(res.body.name).toBe('Alice');
      expect(res.body.email).toBe('post-alice@test.com');
      expect(res.body.age).toBe(30);
      expect(res.body.createdAt).toBeDefined();
      expect(res.body.updatedAt).toBeDefined();
    });

    it('409 — returns Conflict when email is already taken', async () => {
      await createUser({ email: 'conflict@test.com' });

      const res: { body: { message: string } } = await request(
        app.getHttpServer(),
      )
        .post(BASE)
        .send({ name: 'Bob', email: 'conflict@test.com', age: 25 })
        .expect(409);

      expect(res.body.message).toContain('conflict@test.com');
    });

    it('400 — rejects missing required fields', async () => {
      const res: { body: { message: string[] } } = await request(
        app.getHttpServer(),
      )
        .post(BASE)
        .send({ name: 'No Email' })
        .expect(400);

      expect(res.body.message).toBeInstanceOf(Array);
    });

    it('400 — rejects invalid email format', async () => {
      await request(app.getHttpServer())
        .post(BASE)
        .send({ name: 'Alice', email: 'not-an-email', age: 30 })
        .expect(400);
    });

    it('400 — rejects age below minimum (1)', async () => {
      await request(app.getHttpServer())
        .post(BASE)
        .send({ name: 'Alice', email: 'age@test.com', age: 0 })
        .expect(400);
    });

    it('400 — rejects age above maximum (120)', async () => {
      await request(app.getHttpServer())
        .post(BASE)
        .send({ name: 'Alice', email: 'age2@test.com', age: 121 })
        .expect(400);
    });

    it('400 — rejects unknown extra fields (forbidNonWhitelisted)', async () => {
      await request(app.getHttpServer())
        .post(BASE)
        .send({
          name: 'Alice',
          email: 'extra@test.com',
          age: 30,
          role: 'admin',
        })
        .expect(400);
    });
  });

  describe('GET /users', () => {
    it('200 — returns an array', async () => {
      const res = await request(app.getHttpServer()).get(BASE).expect(200);

      expect(Array.isArray(res.body)).toBe(true);
    });

    it('200 — newly created users appear in the list', async () => {
      const created = await createUser({
        email: 'list-user@test.com',
        name: 'List User',
      });

      const res: { body: User[] } = await request(app.getHttpServer())
        .get(BASE)
        .expect(200);

      const found: User | undefined = res.body.find(
        (u: { id: string }) => u.id === created.id,
      );
      expect(found).toBeDefined();
      expect(found?.email).toBe('list-user@test.com');
    });
  });

  describe('GET /users/:id', () => {
    it('200 — returns the correct user', async () => {
      const created = await createUser({ email: 'getone@test.com' });

      const res: { body: User } = await request(app.getHttpServer())
        .get(`${BASE}/${created.id}`)
        .expect(200);

      expect(res.body.id).toBe(created.id);
      expect(res.body.email).toBe('getone@test.com');
    });

    it('404 — returns Not Found for unknown UUID', async () => {
      const res: { body: { message: string } } = await request(
        app.getHttpServer(),
      )
        .get(`${BASE}/00000000-0000-0000-0000-000000000000`)
        .expect(404);

      expect(res.body.message).toBeDefined();
    });

    it('400 — returns Bad Request for malformed UUID', async () => {
      await request(app.getHttpServer()).get(`${BASE}/not-a-uuid`).expect(400);
    });
  });

  describe('PUT /users/:id', () => {
    it('200 — updates and returns the user', async () => {
      const created = await createUser({ email: 'update-me@test.com' });

      const res: { body: User } = await request(app.getHttpServer())
        .put(`${BASE}/${created.id}`)
        .send({ name: 'Alice Updated' })
        .expect(200);

      expect(res.body.id).toBe(created.id);
      expect(res.body.name).toBe('Alice Updated');
      expect(res.body.email).toBe('update-me@test.com'); // unchanged
    });

    it('200 — updatedAt is later than createdAt after update', async () => {
      const created = await createUser({ email: 'timestamp@test.com' });

      // Small delay so updatedAt is measurably different
      await new Promise((r) => setTimeout(r, 5));

      const res: { body: User } = await request(app.getHttpServer())
        .put(`${BASE}/${created.id}`)
        .send({ name: 'Updated' })
        .expect(200);

      expect(new Date(res.body.updatedAt).getTime()).toBeGreaterThan(
        new Date(created.createdAt).getTime(),
      );
    });

    it('200 — partial update: only provided fields change', async () => {
      const created = await createUser({ email: 'partial@test.com', age: 30 });

      const res: { body: User } = await request(app.getHttpServer())
        .put(`${BASE}/${created.id}`)
        .send({ age: 31 })
        .expect(200);

      expect(res.body.age).toBe(31);
      expect(res.body.name).toBe(created.name);
      expect(res.body.email).toBe(created.email);
    });

    it('409 — returns Conflict when updating to a taken email', async () => {
      await createUser({ email: 'owner@test.com' });
      const second = await createUser({
        email: 'stealer@test.com',
        name: 'Bob',
      });

      await request(app.getHttpServer())
        .put(`${BASE}/${second.id}`)
        .send({ email: 'owner@test.com' })
        .expect(409);
    });

    it('404 — returns Not Found for unknown UUID', async () => {
      await request(app.getHttpServer())
        .put(`${BASE}/00000000-0000-0000-0000-000000000000`)
        .send({ name: 'Ghost' })
        .expect(404);
    });

    it('400 — rejects malformed UUID in param', async () => {
      await request(app.getHttpServer())
        .put(`${BASE}/not-a-uuid`)
        .send({ name: 'X' })
        .expect(400);
    });

    it('400 — rejects unknown extra fields', async () => {
      const created = await createUser({ email: 'extra-put@test.com' });

      await request(app.getHttpServer())
        .put(`${BASE}/${created.id}`)
        .send({ name: 'Alice', unknownField: 'oops' })
        .expect(400);
    });
  });

  describe('DELETE /users/:id', () => {
    it('204 — deletes user and returns no body', async () => {
      const created = await createUser({ email: 'delete-me@test.com' });

      await request(app.getHttpServer())
        .delete(`${BASE}/${created.id}`)
        .expect(204);
    });

    it('404 — subsequent GET returns Not Found after deletion', async () => {
      const created = await createUser({ email: 'gone@test.com' });

      await request(app.getHttpServer())
        .delete(`${BASE}/${created.id}`)
        .expect(204);

      await request(app.getHttpServer())
        .get(`${BASE}/${created.id}`)
        .expect(404);
    });

    it('404 — returns Not Found for unknown UUID', async () => {
      await request(app.getHttpServer())
        .delete(`${BASE}/00000000-0000-0000-0000-000000000000`)
        .expect(404);
    });

    it('400 — rejects malformed UUID', async () => {
      await request(app.getHttpServer())
        .delete(`${BASE}/not-a-uuid`)
        .expect(400);
    });
  });
});
