import { JwtService } from "@nestjs/jwt";
import { PrismaService } from "../prisma/prisma.service.js";
import { ConflictException, Injectable, UnauthorizedException } from "@nestjs/common";
import { CreateAuthDto } from "./create.auth.dto.js";
import { LoginDto } from "./login.dto.js";
import * as bcrypt from 'bcrypt';
@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
  ) {}
  async login(loginDto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: {
        email: loginDto.email,
      },
    });
    if (!user) {
      throw new UnauthorizedException('email or password is incorrect');
    }
    const isPasswordCorrect =await bcrypt.compare(loginDto.password, user.password);
    if(isPasswordCorrect){
        const payload={
          sub:user.id,
          username:user.username,
        email:user.email,
        id:user.id,
        role:user.role
      }
      const token=await this.jwtService.sign(payload);
      return { accessToken: token, user: { id: user.id, username: user.username, email: user.email, role: user.role } };
    }
    throw new UnauthorizedException('email or password is incorrect');
  }

  async register(userData: CreateAuthDto) {
    const existing = await this.prisma.user.findFirst({
      where: { OR: [{ email: userData.email }, { username: userData.username }] },
    });
    if (existing) throw new ConflictException('Email or username is already in use');
    const password = await bcrypt.hash(userData.password, 10);
    const user = await this.prisma.user.create({
      data: { username: userData.username, email: userData.email, password },
    });
    return { id: user.id, username: user.username, email: user.email, role: user.role };
  }
}