import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsIn, IsOptional, IsString, MinLength } from 'class-validator';

export class UpdateSchedulerConfigDto {
  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  enabled?: boolean;

  @ApiPropertyOptional({ example: '0 7 * * 1', description: 'Expressão cron (padrão: segunda às 07:00)' })
  @IsOptional()
  @IsString()
  cronExpression?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  requireApproval?: boolean;

  @ApiPropertyOptional({ enum: ['mock', 'gemini', 'groq', 'ollama'] })
  @IsOptional()
  @IsIn(['mock', 'gemini', 'groq', 'ollama'])
  textProvider?: 'mock' | 'gemini' | 'groq' | 'ollama';

  @ApiPropertyOptional({ enum: ['mock', 'pollinations', 'huggingface'] })
  @IsOptional()
  @IsIn(['mock', 'pollinations', 'huggingface'])
  imageProvider?: 'mock' | 'pollinations' | 'huggingface';
}

export class UpdateHeroCampaignDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(3)
  title?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(3)
  subtitle?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  summary?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  ctaText?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  ctaUrl?: string;
}
