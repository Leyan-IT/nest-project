import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class EnrollmentService {
  constructor(private readonly prisma: PrismaService) {}

  async enroll(studentId: number, courseId: number) {
    const course = await this.prisma.course.findUnique({ where: { id: courseId } });
    if (!course || course.status !== 'PUBLISHED') throw new NotFoundException('Published course not found');
    try {
      return await this.prisma.enrollment.create({
        data: { studentId, courseId },
        include: { course: true },
      });
    } catch (error: unknown) {
      if (error instanceof Error && error.message.includes('Unique constraint')) {
        throw new ConflictException('Student is already enrolled in this course');
      }
      throw error;
    }
  }

  listForStudent(studentId: number) {
    return this.prisma.enrollment.findMany({
      where: { studentId },
      include: { course: { include: { teacher: { select: { id: true, username: true } } } } },
      orderBy: { enrolledAt: 'desc' },
    });
  }

  listForCourse(courseId: number) {
    return this.prisma.enrollment.findMany({
      where: { courseId },
      include: { student: { select: { id: true, username: true, email: true } } },
      orderBy: { enrolledAt: 'desc' },
    });
  }

  async remove(id: number, user: { userId: number; role: string }) {
    const enrollment = await this.prisma.enrollment.findUnique({ where: { id }, include: { course: true } });
    if (!enrollment) throw new NotFoundException('Enrollment not found');
    if (user.role !== 'ADMIN' && user.userId !== enrollment.studentId) {
      throw new ForbiddenException('You can only manage your own enrollments');
    }
    await this.prisma.enrollment.delete({ where: { id } });
    return { message: 'Enrollment removed successfully' };
  }
}
