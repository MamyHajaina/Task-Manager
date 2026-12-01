import { IsDefined, IsInt, Min, ValidateIf } from 'class-validator';

export class AssignTaskDto {
  @ValidateIf((_object, value) => value !== null)
  @IsDefined()
  @IsInt()
  @Min(1)
  assigneeId!: number | null;
}
