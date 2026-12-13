import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateAuthDto } from '../auth/create.auth.dto.js';
import * as bcrypt from 'bcrypt';
import { Role } from '../generated/prisma/enums.js';
import { UpdateUserDto } from './update-user.dto.js';

@Injectable()
export class UserService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.user.findMany({
      select: { id: true, username: true, email: true, role: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(data: CreateAuthDto, role: Role) {
    const existing = await this.prisma.user.findFirst({
      where: { OR: [{ email: data.email }, { username: data.username }] },
    });
    if (existing) throw new ConflictException('Email or username is already in use');
    const user = await this.prisma.user.create({
      data: { ...data, role, password: await bcrypt.hash(data.password, 10) },
    });
    return { id: user.id, username: user.username, email: user.email, role: user.role };
  }

  async remove(id: number) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    await this.prisma.user.delete({ where: { id } });
    return { message: 'User deleted successfully' };
  }

  async updateTeacher(id: number, data: UpdateUserDto) {
    const teacher = await this.prisma.user.findUnique({ where: { id } });
    if (!teacher || teacher.role !== Role.TEACHER) {
      throw new NotFoundException('Teacher not found');
    }

    const duplicate = await this.prisma.user.findFirst({
      where: {
        id: { not: id },
        OR: [
          ...(data.email ? [{ email: data.email }] : []),
          ...(data.username ? [{ username: data.username }] : []),
        ],
      },
    });
    if (duplicate) throw new ConflictException('Email or username is already in use');

    const updated = await this.prisma.user.update({
      where: { id },
      data: {
        username: data.username,
        email: data.email,
        password: data.password ? await bcrypt.hash(data.password, 10) : undefined,
      },
    });
    return {
      id: updated.id,
      username: updated.username,
      email: updated.email,
      role: updated.role,
    };
  }
}
