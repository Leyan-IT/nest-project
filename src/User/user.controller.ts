import { Body, Controller, Delete, ForbiddenException, Get, Param, ParseIntPipe, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../common/decorators/guards/roles.guard.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { UserRole } from '../auth/role.enum.js';
import { UserService } from './user.service.js';
import { CreateUserDto } from './create-user.dto.js';
import { UpdateUserDto } from './update-user.dto.js';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@Controller('users')
@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  findAll() { return this.userService.findAll(); }

  @Post()
  create(@Body() data: CreateUserDto) {
    return this.userService.create(data, data.role);
  }

  @Patch(':id')
  @Roles(UserRole.TEACHER)
  updateTeacher(
    @Param('id', ParseIntPipe) id: number,
    @Body() data: UpdateUserDto,
    @Req() req: { user: { userId: number } },
  ) {
    if (req.user.userId !== id) {
      throw new ForbiddenException('Teachers can only update their own account');
    }
    return this.userService.updateTeacher(id, data);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) { return this.userService.remove(id); }
}
