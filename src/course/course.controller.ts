import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { CourseStatus } from '../generated/prisma/enums.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../common/decorators/guards/roles.guard.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { UserRole } from '../auth/role.enum.js';
import { CreateCourseDto, UpdateCourseDto } from './course.dto.js';
import { CourseService } from './course.service.js';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@Controller('courses')
@ApiTags('Courses')
export class CourseController {
  constructor(private readonly service: CourseService) {}

  @Get()
  findAll(@Query('page') page?: string, @Query('limit') limit?: string, @Query('search') search?: string, @Query('status') status?: CourseStatus, @Query('sort') sort?: 'asc' | 'desc') {
    return this.service.findAll({ page: page ? +page : undefined, limit: limit ? +limit : undefined, search, status, sort });
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) { return this.service.findOne(id); }

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  create(@Body() data: CreateCourseDto, @Req() req: { user: { userId: number } }) { return this.service.create(data, req.user.userId); }

  @Patch(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  update(@Param('id', ParseIntPipe) id: number, @Body() data: UpdateCourseDto, @Req() req: { user: { userId: number; role: string } }) { return this.service.update(id, data, req.user); }

  @Delete(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  remove(@Param('id', ParseIntPipe) id: number, @Req() req: { user: { userId: number; role: string } }) { return this.service.remove(id, req.user); }
}
