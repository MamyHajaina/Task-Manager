import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { UsersService } from './users.service';

@Controller('users')
@ApiTags('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @ApiOperation({ summary: 'Lister les personnes assignables' })
  @ApiResponse({ status: 200, description: 'Liste des personnes disponibles.' })
  findAll() {
    return this.usersService.findAll();
  }
}
