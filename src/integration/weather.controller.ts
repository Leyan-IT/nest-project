import { Controller, Get, Query } from '@nestjs/common';
import { ApiService } from './api.service.js';
import { WeatherQueryDto } from './weather-query.dto.js';

@Controller('weather')
export class WeatherController {
  constructor(private readonly apiService: ApiService) {}

  @Get('current')
  getCurrentWeather(@Query() query: WeatherQueryDto) {
    return this.apiService.getCurrentWeather(
      query.latitude,
      query.longitude,
    );
  }
}
