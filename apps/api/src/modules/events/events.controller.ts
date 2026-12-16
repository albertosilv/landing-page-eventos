import { Body, Controller, Get, Param, Post, Put, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { AuthenticatedUser, CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { ListEventsQueryDto, UpdateCalendarConfigDto } from './dto/events.dto';
import { EventsService } from './events.service';

@ApiTags('Events')
@Controller('events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Get()
  @ApiOperation({ summary: 'Lista próximos eventos em ordem cronológica com filtros (público)' })
  listPublicEvents(@Query() query: ListEventsQueryDto) {
    return this.eventsService.listPublicEvents(query);
  }

  @Get('admin/config')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.CONTENT_MANAGER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Retorna configuração atual do Google Calendar (sem expor segredos)' })
  getAdminConfig() {
    return this.eventsService.getAdminConfig();
  }

  @Put('admin/config')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Atualiza configuração da integração com Google Calendar (somente ADMIN)' })
  updateAdminConfig(
    @Body() dto: UpdateCalendarConfigDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.eventsService.updateAdminConfig(dto, user.id);
  }

  @Post('admin/sync')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.CONTENT_MANAGER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Dispara sincronização manual com a agenda configurada' })
  syncNow(@CurrentUser() user: AuthenticatedUser) {
    return this.eventsService.syncEvents(user.id);
  }

  @Get('admin/all')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.CONTENT_MANAGER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Lista todos os eventos persistidos (incluindo cancelados/passados)' })
  listAllAdmin() {
    return this.eventsService.listAllAdminEvents();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Retorna detalhes de um evento específico (público)' })
  getEventById(@Param('id') id: string) {
    return this.eventsService.getEventById(id);
  }
}
