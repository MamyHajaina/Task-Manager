import { TaskPriority, TaskStatus } from '@prisma/client';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateTaskDto {
  @ApiProperty({ example: 'Préparer la présentation', maxLength: 200 })
  @IsString()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsNotEmpty()
  @MaxLength(200)
  title!: string;

  @IsOptional()
  @ApiPropertyOptional({ example: 'Préparer le support et les notes.', maxLength: 5000, nullable: true })
  @IsString()
  @MaxLength(5000)
  description?: string | null;

  @IsOptional()
  @ApiPropertyOptional({ enum: TaskStatus, default: TaskStatus.TODO })
  @IsEnum(TaskStatus)
  status?: TaskStatus;

  @IsOptional()
  @ApiPropertyOptional({ enum: TaskPriority, default: TaskPriority.MEDIUM })
  @IsEnum(TaskPriority)
  priority?: TaskPriority;

  @ValidateIf((_object, value) => value !== undefined && value !== null)
  @ApiPropertyOptional({ type: Number, nullable: true, example: 1 })
  @IsInt()
  @Min(1)
  assigneeId?: number | null;
}
