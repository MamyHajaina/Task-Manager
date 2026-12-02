import { TasksService } from './tasks.service';
import { PrismaService } from '../prisma/prisma.service';

describe('TasksService.findAll', () => {
  it('applies the requested server-side sorting', async () => {
    const findMany = jest.fn().mockResolvedValue([]);
    const prisma = { task: { findMany } } as unknown as PrismaService;
    const service = new TasksService(prisma);

    await service.findAll({ sortBy: 'priority', sortOrder: 'asc' });

    expect(findMany).toHaveBeenCalledWith(expect.objectContaining({
      orderBy: { priority: 'asc' },
    }));
  });

  it('defaults to newest tasks first', async () => {
    const findMany = jest.fn().mockResolvedValue([]);
    const prisma = { task: { findMany } } as unknown as PrismaService;
    const service = new TasksService(prisma);

    await service.findAll({});

    expect(findMany).toHaveBeenCalledWith(expect.objectContaining({
      orderBy: { createdAt: 'desc' },
    }));
  });
});
