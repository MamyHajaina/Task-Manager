import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, TaskStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { QueryTaskDto } from './dto/query-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

const taskInclude = { assignee: true } as const;

@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(query: QueryTaskDto) {
    return this.prisma.task.findMany({
      where: {
        ...(query.status ? { status: query.status } : {}),
        ...(query.priority ? { priority: query.priority } : {}),
        ...(query.assigneeId !== undefined
          ? { assigneeId: query.assigneeId }
          : {}),
        ...(query.search
          ? { title: { contains: query.search } }
          : {}),
      },
      include: taskInclude,
      orderBy: { [query.sortBy ?? 'createdAt']: query.sortOrder ?? 'desc' },
    });
  }

  async findOne(id: number) {
    const task = await this.prisma.task.findUnique({
      where: { id },
      include: taskInclude,
    });
    if (!task) throw new NotFoundException(`Task ${id} not found`);
    return task;
  }

  async create(dto: CreateTaskDto) {
    if (dto.assigneeId != null) await this.ensureUserExists(dto.assigneeId);
    try {
      return await this.prisma.task.create({
        data: {
          title: dto.title,
          description: dto.description,
          status: dto.status,
          priority: dto.priority,
          assigneeId: dto.assigneeId,
        },
        include: taskInclude,
      });
    } catch (error) {
      this.throwMappedPrismaError(error);
    }
  }

  async update(id: number, dto: UpdateTaskDto) {
    await this.findOne(id);
    if (dto.assigneeId != null) await this.ensureUserExists(dto.assigneeId);
    try {
      return await this.prisma.task.update({
        where: { id },
        data: dto,
        include: taskInclude,
      });
    } catch (error) {
      this.throwMappedPrismaError(error);
    }
  }

  async updateStatus(id: number, status: TaskStatus) {
    return this.update(id, { status });
  }

  async assign(id: number, assigneeId: number | null) {
    await this.findOne(id);
    if (assigneeId !== null) await this.ensureUserExists(assigneeId);
    try {
      return await this.prisma.task.update({
        where: { id },
        data: { assigneeId },
        include: taskInclude,
      });
    } catch (error) {
      this.throwMappedPrismaError(error);
    }
  }

  async remove(id: number): Promise<void> {
    await this.findOne(id);
    try {
      await this.prisma.task.delete({ where: { id } });
    } catch (error) {
      this.throwMappedPrismaError(error);
    }
  }

  private async ensureUserExists(id: number): Promise<void> {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new BadRequestException(`Assignee ${id} does not exist`);
  }

  private throwMappedPrismaError(error: unknown): never {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2003') {
        throw new BadRequestException('The referenced user does not exist');
      }
      if (error.code === 'P2025') {
        throw new NotFoundException('Task not found');
      }
    }
    throw error;
  }
}
