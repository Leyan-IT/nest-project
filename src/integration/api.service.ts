import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';

export interface OpenMeteoResponse {
  latitude: number;
  longitude: number;
  timezone: string;
  current: {
    time: string;
    interval: number;
    temperature_2m: number;
    relative_humidity_2m: number;
    weather_code: number;
    wind_speed_10m: number;
  };
}

@Injectable()
export class ApiService {
  constructor(private readonly httpService: HttpService) {}

  async get<T>(
    path: string,
    params?: Record<string, string | number>,
  ): Promise<T> {
    const response = await firstValueFrom(
      this.httpService.get<T>(path, { params }),
    );
    return response.data;
  }

  async post<TResponse, TBody>(
    path: string,
    body: TBody,
  ): Promise<TResponse> {
    const response = await firstValueFrom(
      this.httpService.post<TResponse>(path, body),
    );
    return response.data;
  }

  getCurrentWeather(
    latitude: number,
    longitude: number,
  ): Promise<OpenMeteoResponse> {
    return this.get<OpenMeteoResponse>('/forecast', {
      latitude,
      longitude,
      current:
        'temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m',
      timezone: 'auto',
    });
  }
}