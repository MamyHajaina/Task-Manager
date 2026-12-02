import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { rmSync } from 'node:fs';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';

describe('Tasks API (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }));
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
    const testDatabaseDirectory = process.env.TASK_MANAGER_TEST_DB_DIR;
    if (testDatabaseDirectory) rmSync(testDatabaseDirectory, { recursive: true, force: true });
  });

  it('creates, lists, moves, and deletes a task over HTTP', async () => {
    const createResponse = await request(app.getHttpServer())
      .post('/tasks')
      .send({
        title: 'Test E2E tâche temporaire',
        description: 'Créée uniquement pour le test',
        status: 'TODO',
        priority: 'MEDIUM',
      })
      .expect(201);
    const taskId = createResponse.body.id as number;

    expect(createResponse.body).toEqual(expect.objectContaining({
      id: expect.any(Number),
      title: 'Test E2E tâche temporaire',
      status: 'TODO',
      priority: 'MEDIUM',
    }));

    const listResponse = await request(app.getHttpServer()).get('/tasks').expect(200);
    expect(listResponse.body).toEqual(expect.arrayContaining([
      expect.objectContaining({ id: taskId, title: 'Test E2E tâche temporaire' }),
    ]));

    const statusResponse = await request(app.getHttpServer())
      .patch(`/tasks/${taskId}/status`)
      .send({ status: 'IN_PROGRESS' })
      .expect(200);
    expect(statusResponse.body.status).toBe('IN_PROGRESS');

    const filteredResponse = await request(app.getHttpServer())
      .get('/tasks')
      .query({ status: 'IN_PROGRESS' })
      .expect(200);
    expect(filteredResponse.body).toEqual(expect.arrayContaining([
      expect.objectContaining({ id: taskId, status: 'IN_PROGRESS' }),
    ]));
    expect(filteredResponse.body.every((task: { status: string }) => task.status === 'IN_PROGRESS')).toBe(true);

    await request(app.getHttpServer()).get('/tasks').query({ status: 'INVALID' }).expect(400);

    await request(app.getHttpServer()).delete(`/tasks/${taskId}`).expect(204);
  });

  it('returns 400 for invalid input and 404 for missing resources', async () => {
    await request(app.getHttpServer())
      .post('/tasks')
      .send({ priority: 'MEDIUM' })
      .expect(400);

    await request(app.getHttpServer())
      .post('/tasks')
      .send({ title: 'Priorité incorrecte', priority: 'URGENT' })
      .expect(400);

    await request(app.getHttpServer()).get('/tasks/999999').expect(404);

    const createResponse = await request(app.getHttpServer())
      .post('/tasks')
      .send({ title: 'Tâche pour tester une assignation invalide' })
      .expect(201);
    const taskId = createResponse.body.id as number;

    await request(app.getHttpServer())
      .patch(`/tasks/${taskId}/assign`)
      .send({ assigneeId: 999999 })
      .expect(404);

    await request(app.getHttpServer()).delete(`/tasks/${taskId}`).expect(204);
  });
});
