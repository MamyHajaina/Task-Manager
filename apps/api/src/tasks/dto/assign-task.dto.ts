import { IsDefined, IsInt, Min, ValidateIf } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AssignTaskDto {
  @ApiProperty({ type: Number, nullable: true, example: 1, description: 'Identifiant de la personne, ou null pour désassigner.' })
  @ValidateIf((_object, value) => value !== null)
  @IsDefined()
  @IsInt()
  @Min(1)
  assigneeId!: number | null;
}
