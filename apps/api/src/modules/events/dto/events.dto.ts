import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsIn, IsOptional, IsString } from 'class-validator';

export class ListEventsQueryDto {
  @ApiPropertyOptional({ example: 'Congresso' })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional({ enum: ['all', 'week', 'month'], default: 'all' })
  @IsOptional()
  @IsIn(['all', 'week', 'month'])
  period?: 'all' | 'week' | 'month';

  @ApiPropertyOptional({ example: 'Tecnologia' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ example: 'false' })
  @IsOptional()
  @IsString()
  includePast?: string;
}

export class UpdateCalendarConfigDto {
  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  enabled?: boolean;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  useDemoMode?: boolean;

  @ApiPropertyOptional({ example: 'sua-agenda@group.calendar.google.com' })
  @IsOptional()
  @IsString()
  calendarId?: string;

  @ApiPropertyOptional({ example: 'https://calendar.google.com/calendar/embed?src=...' })
  @IsOptional()
  @IsString()
  publicCalendarUrl?: string;

  @ApiPropertyOptional({ description: 'Chave da Google Calendar API (agenda pública)' })
  @IsOptional()
  @IsString()
  apiKey?: string;

  @ApiPropertyOptional({ description: 'Access Token OAuth 2.0 (agenda privada)' })
  @IsOptional()
  @IsString()
  oauthAccessToken?: string;
}
