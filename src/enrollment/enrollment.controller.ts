import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../common/decorators/guards/roles.guard.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { UserRole } from '../auth/role.enum.js';
import { CreateEnrollmentDto } from './enrollment.dto.js';
import { EnrollmentService } from './enrollment.service.js';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@Controller('enrollments')
@ApiTags('Enrollments')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
export class EnrollmentController {
  constructor(private readonly service: EnrollmentService) {}

  @Post()
  @Roles(UserRole.STUDENT)
  enroll(@Body() data: CreateEnrollmentDto, @Req() req: { user: { userId: number } }) {
    return this.service.enroll(req.user.userId, data.courseId);
  }

  @Get('mine')
  @Roles(UserRole.STUDENT)
  mine(@Req() req: { user: { userId: number } }) { return this.service.listForStudent(req.user.userId); }

  @Get('course/:courseId')
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  forCourse(@Param('courseId', ParseIntPipe) courseId: number) { return this.service.listForCourse(courseId); }

  @Delete(':id')
  @Roles(UserRole.STUDENT, UserRole.ADMIN)
  remove(@Param('id', ParseIntPipe) id: number, @Req() req: { user: { userId: number; role: string } }) { return this.service.remove(id, req.user); }
}
