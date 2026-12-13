import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module.js';
import { UserModule } from './User/user.module.js';
import { AuthModule } from './auth/auth.module.js';
import { ApiModule } from './integration/api.module.js';
import { CourseModule } from './course/course.module.js';
import { EnrollmentModule } from './enrollment/enrollment.module.js';
import { AppController } from './app.controller.js';

@Module({
imports:[ConfigModule.forRoot({isGlobal : true}),
    PrismaModule,
    AuthModule,
    UserModule,
    ApiModule,
    CourseModule,
    EnrollmentModule,
],
controllers: [AppController],
})
export class AppModule {}
