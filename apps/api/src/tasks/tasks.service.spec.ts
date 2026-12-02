import { NotFoundException } from '@nestjs/common';
import { TaskPriority, TaskStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { TasksService } from './tasks.service';

describe('TasksService', () => {
  let service: TasksService;
  let prisma: {
    task: {
      findMany: jest.Mock;
      findUnique: jest.Mock;
      create: jest.Mock;
    };
    user: { findUnique: jest.Mock };
  };

  beforeEach(() => {
    prisma = {
      task: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        create: jest.fn(),
      },
      user: { findUnique: jest.fn() },
    };
    service = new TasksService(prisma as unknown as PrismaService);
  });

  it('returns tasks with assignees and passes filters to Prisma', async () => {
    const tasks = [
      {
        id: 12,
        title: 'Préparer le lancement',
        status: TaskStatus.IN_PROGRESS,
        priority: TaskPriority.HIGH,
        assigneeId: 4,
        assignee: { id: 4, name: 'Sarah', email: 'sarah@example.test' },
      },
    ];
    prisma.task.findMany.mockResolvedValue(tasks);

    const result = await service.findAll({
      status: TaskStatus.IN_PROGRESS,
      priority: TaskPriority.HIGH,
      assigneeId: 4,
      search: 'lancement',
      sortBy: 'title',
      sortOrder: 'asc',
    });

    expect(result).toEqual(tasks);
    expect(result[0].assignee).toEqual(tasks[0].assignee);
    expect(prisma.task.findMany).toHaveBeenCalledWith({
      where: {
        status: TaskStatus.IN_PROGRESS,
        priority: TaskPriority.HIGH,
        assigneeId: 4,
        title: { contains: 'lancement' },
      },
      include: { assignee: true },
      orderBy: { title: 'asc' },
    });
  });

  it('creates a task with its assigned user', async () => {
    const input = {
      title: 'Préparer la démonstration',
      description: 'Valider le parcours',
      status: TaskStatus.TODO,
      priority: TaskPriority.MEDIUM,
      assigneeId: 4,
    };
    const createdTask = { id: 20, ...input, assignee: { id: 4, name: 'Sarah' } };
    prisma.user.findUnique.mockResolvedValue({ id: 4 });
    prisma.task.create.mockResolvedValue(createdTask);

    const result = await service.create(input);

    expect(result).toEqual(createdTask);
    expect(prisma.user.findUnique).toHaveBeenCalledWith({ where: { id: 4 } });
    expect(prisma.task.create).toHaveBeenCalledWith({
      data: input,
      include: { assignee: true },
    });
  });

  it('throws a 404 when the requested task does not exist', async () => {
    prisma.task.findUnique.mockResolvedValue(null);

    await expect(service.findOne(999)).rejects.toBeInstanceOf(NotFoundException);
    expect(prisma.task.findUnique).toHaveBeenCalledWith({
      where: { id: 999 },
      include: { assignee: true },
    });
  });
});
