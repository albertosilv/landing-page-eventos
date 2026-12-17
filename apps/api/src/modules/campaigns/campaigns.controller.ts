import { Body, Controller, Get, Param, Patch, Post, Put, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { AuthenticatedUser, CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CampaignsService } from './campaigns.service';
import { UpdateHeroCampaignDto, UpdateSchedulerConfigDto } from './dto/campaigns.dto';

@ApiTags('Campaigns & AI Agents')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('campaigns')
export class CampaignsController {
  constructor(private readonly campaignsService: CampaignsService) {}

  @Get()
  @Roles(UserRole.ADMIN, UserRole.CONTENT_MANAGER)
  @ApiOperation({ summary: 'Lista histórico de campanhas geradas pelos agentes de IA' })
  listCampaigns() {
    return this.campaignsService.listCampaigns();
  }

  @Post('generate')
  @Roles(UserRole.ADMIN, UserRole.CONTENT_MANAGER)
  @ApiOperation({ summary: 'Dispara manualmente o pipeline dos 4 agentes de IA gratuitos' })
  generateNow(@CurrentUser() user: AuthenticatedUser) {
    return this.campaignsService.generateNow(user.id);
  }

  @Post(':id/approve')
  @Roles(UserRole.ADMIN, UserRole.CONTENT_MANAGER)
  @ApiOperation({ summary: 'Aprova e publica a campanha como Hero Section ativa' })
  approveAndPublish(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.campaignsService.approveAndPublish(id, user.id);
  }

  @Post(':id/reject')
  @Roles(UserRole.ADMIN, UserRole.CONTENT_MANAGER)
  @ApiOperation({ summary: 'Rejeita uma campanha gerada' })
  rejectCampaign(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.campaignsService.rejectCampaign(id, user.id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.CONTENT_MANAGER)
  @ApiOperation({ summary: 'Edita título, subtítulo, resumo ou CTA de uma campanha (RF51)' })
  updateCampaign(
    @Param('id') id: string,
    @Body() dto: UpdateHeroCampaignDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.campaignsService.updateCampaignTexts(id, dto, user.id);
  }

  @Get('agents/logs')
  @Roles(UserRole.ADMIN, UserRole.CONTENT_MANAGER)
  @ApiOperation({ summary: 'Monitoramento das execuções dos agentes de IA e consumo (RF49/RNF12)' })
  listAgentLogs(@Query('limit') limit?: string) {
    const parsed = limit ? Number(limit) : 50;
    return this.campaignsService.listAgentLogs(Number.isNaN(parsed) ? 50 : parsed);
  }

  @Get('scheduler/config')
  @Roles(UserRole.ADMIN, UserRole.CONTENT_MANAGER)
  @ApiOperation({ summary: 'Consulta configuração de agendamento semanal e provedores gratuitos' })
  getSchedulerConfig() {
    return this.campaignsService.getSchedulerConfig();
  }

  @Put('scheduler/config')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Atualiza agendamento semanal, obrigatoriedade de aprovação e provedores (ADMIN)' })
  updateSchedulerConfig(
    @Body() dto: UpdateSchedulerConfigDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.campaignsService.updateSchedulerConfig(dto, user.id);
  }
}
