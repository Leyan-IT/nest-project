import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { CourseStatus } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateCourseDto, UpdateCourseDto } from './course.dto.js';

@Injectable()
export class CourseService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: { page?: number; limit?: number; search?: string; status?: CourseStatus; sort?: 'asc' | 'desc' }) {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(100, Math.max(1, query.limit ?? 10));
    const where = {
      ...(query.status ? { status: query.status } : {}),
      ...(query.search ? { OR: [{ title: { contains: query.search, mode: 'insensitive' as const } }, { description: { contains: query.search, mode: 'insensitive' as const } }] } : {}),
    };
    const [items, total] = await this.prisma.$transaction([
      this.prisma.course.findMany({
        where, skip: (page - 1) * limit, take: limit,
        orderBy: { createdAt: query.sort ?? 'desc' },
        include: { teacher: { select: { id: true, username: true } }, _count: { select: { enrollments: true } } },
      }),
      this.prisma.course.count({ where }),
    ]);
    return { items, meta: { page, limit, total, pages: Math.ceil(total / limit) } };
  }

  findOne(id: number) {
    return this.prisma.course.findUnique({
      where: { id },
      include: { teacher: { select: { id: true, username: true } }, enrollments: { include: { student: { select: { id: true, username: true, email: true } } } } },
    }).then((course) => {
      if (!course) throw new NotFoundException('Course not found');
      return course;
    });
  }

  async create(data: CreateCourseDto, teacherId: number) {
    return this.prisma.course.create({ data: { ...data, teacherId } });
  }

  async update(id: number, data: UpdateCourseDto, user: { userId: number; role: string }) {
    const course = await this.prisma.course.findUnique({ where: { id } });
    if (!course) throw new NotFoundException('Course not found');
    if (user.role !== 'ADMIN' && course.teacherId !== user.userId) throw new ForbiddenException('You can only manage your own courses');
    return this.prisma.course.update({ where: { id }, data });
  }

  async remove(id: number, user: { userId: number; role: string }) {
    const course = await this.prisma.course.findUnique({ where: { id } });
    if (!course) throw new NotFoundException('Course not found');
    if (user.role !== 'ADMIN' && course.teacherId !== user.userId) throw new ForbiddenException('You can only manage your own courses');
    await this.prisma.course.delete({ where: { id } });
    return { message: 'Course deleted successfully' };
  }
}
