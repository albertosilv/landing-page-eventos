import { Body, Controller, Get, Post, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { AuthenticatedUser, CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { UpdateInstagramConfigDto, UpdateYouTubeConfigDto } from './dto/social.dto';
import { SocialService } from './social.service';

@ApiTags('Social Media (YouTube & Instagram)')
@Controller('social')
export class SocialController {
  constructor(private readonly socialService: SocialService) {}

  @Get('youtube')
  @ApiOperation({ summary: 'Retorna vídeos recentes do YouTube em cache (público)' })
  getYouTubeFeed() {
    return this.socialService.getPublicYouTubeFeed();
  }

  @Get('instagram')
  @ApiOperation({ summary: 'Retorna publicações recentes do Instagram em cache (público)' })
  getInstagramFeed() {
    return this.socialService.getPublicInstagramFeed();
  }

  @Get('admin/config')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.CONTENT_MANAGER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Consulta configurações do YouTube e Instagram (sem expor segredos)' })
  getAdminConfigs() {
    return this.socialService.getAdminConfigs();
  }

  @Put('admin/youtube')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Atualiza configuração do YouTube (somente ADMIN)' })
  updateYouTube(@Body() dto: UpdateYouTubeConfigDto, @CurrentUser() user: AuthenticatedUser) {
    return this.socialService.updateYouTubeConfig(dto, user.id);
  }

  @Put('admin/instagram')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Atualiza configuração do Instagram (somente ADMIN)' })
  updateInstagram(@Body() dto: UpdateInstagramConfigDto, @CurrentUser() user: AuthenticatedUser) {
    return this.socialService.updateInstagramConfig(dto, user.id);
  }

  @Post('admin/sync/youtube')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.CONTENT_MANAGER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Sincroniza manualmente vídeos do YouTube' })
  syncYouTube(@CurrentUser() user: AuthenticatedUser) {
    return this.socialService.syncYouTube(user.id);
  }

  @Post('admin/sync/instagram')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.CONTENT_MANAGER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Sincroniza manualmente publicações do Instagram' })
  syncInstagram(@CurrentUser() user: AuthenticatedUser) {
    return this.socialService.syncInstagram(user.id);
  }
}
