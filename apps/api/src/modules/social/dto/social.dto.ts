import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class UpdateYouTubeConfigDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  enabled?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  useDemoMode?: boolean;

  @ApiPropertyOptional({ example: 'UCxxxxxxxxxxxxxx' })
  @IsOptional()
  @IsString()
  channelId?: string;

  @ApiPropertyOptional({ example: 'https://www.youtube.com/@luminaeventos' })
  @IsOptional()
  @IsString()
  channelUrl?: string;

  @ApiPropertyOptional({ example: 3 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(12)
  itemsLimit?: number;

  @ApiPropertyOptional({ description: 'Chave da YouTube Data API v3' })
  @IsOptional()
  @IsString()
  apiKey?: string;
}

export class UpdateInstagramConfigDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  enabled?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  useDemoMode?: boolean;

  @ApiPropertyOptional({ example: '17841400000000000' })
  @IsOptional()
  @IsString()
  accountId?: string;

  @ApiPropertyOptional({ example: 'https://www.instagram.com/luminaeventos' })
  @IsOptional()
  @IsString()
  profileUrl?: string;

  @ApiPropertyOptional({ example: 4 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(12)
  itemsLimit?: number;

  @ApiPropertyOptional({ description: 'Access Token da Instagram Graph API' })
  @IsOptional()
  @IsString()
  accessToken?: string;
}
