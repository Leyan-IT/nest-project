import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ApiService } from './api.service.js';
import { WeatherController } from './weather.controller.js';

@Module({
  imports: [
    ConfigModule,
    HttpModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        baseURL: configService.get<string>('EXTERNAL_API_BASE_URL'),
        timeout: 10_000,
      }),
    }),
  ],
  controllers: [WeatherController],
  providers: [ApiService],
  exports: [ApiService],
})
export class ApiModule {}