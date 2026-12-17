import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { AuthenticatedUser, CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import {
  CreateGalleryItemDto,
  CreateLeadRequestDto,
  CreateServiceItemDto,
  UpdateCompanyProfileDto,
  UpdateGalleryItemDto,
  UpdateLeadStatusDto,
  UpdateServiceItemDto,
} from './dto/institutional.dto';
import { InstitutionalService } from './institutional.service';

@ApiTags('Institutional')
@Controller('institutional')
export class InstitutionalController {
  constructor(private readonly service: InstitutionalService) {}

  @Get('landing')
  @ApiOperation({ summary: 'Retorna dados públicos consolidados da Landing Page' })
  getLandingData() {
    return this.service.getLandingData();
  }

  @Post('leads')
  @ApiOperation({ summary: 'Registra solicitação de orçamento ou contato comercial (público)' })
  createLead(@Body() dto: CreateLeadRequestDto) {
    return this.service.createLead(dto);
  }

  @Put('company')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.CONTENT_MANAGER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Atualiza dados institucionais e identidade visual da empresa' })
  updateCompany(@Body() dto: UpdateCompanyProfileDto, @CurrentUser() user: AuthenticatedUser) {
    return this.service.updateCompany(dto, user.id);
  }

  @Get('services')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.CONTENT_MANAGER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Lista todos os serviços (admin)' })
  listServices() {
    return this.service.listServices(false);
  }

  @Post('services')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.CONTENT_MANAGER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Cria um serviço oferecido pela empresa' })
  createService(@Body() dto: CreateServiceItemDto, @CurrentUser() user: AuthenticatedUser) {
    return this.service.createService(dto, user.id);
  }

  @Put('services/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.CONTENT_MANAGER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Atualiza um serviço existente' })
  updateService(
    @Param('id') id: string,
    @Body() dto: UpdateServiceItemDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.service.updateService(id, dto, user.id);
  }

  @Delete('services/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Remove um serviço (somente ADMIN)' })
  deleteService(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.service.deleteService(id, user.id);
  }

  @Get('gallery')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.CONTENT_MANAGER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Lista todos os itens da galeria (admin)' })
  listGallery() {
    return this.service.listGallery(false);
  }

  @Post('gallery')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.CONTENT_MANAGER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Adiciona fotografia à galeria de eventos' })
  createGalleryItem(@Body() dto: CreateGalleryItemDto, @CurrentUser() user: AuthenticatedUser) {
    return this.service.createGalleryItem(dto, user.id);
  }

  @Put('gallery/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.CONTENT_MANAGER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Atualiza item da galeria' })
  updateGalleryItem(
    @Param('id') id: string,
    @Body() dto: UpdateGalleryItemDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.service.updateGalleryItem(id, dto, user.id);
  }

  @Delete('gallery/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Remove item da galeria (somente ADMIN)' })
  deleteGalleryItem(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.service.deleteGalleryItem(id, user.id);
  }

  @Get('leads')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.CONTENT_MANAGER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Lista solicitações de orçamento recebidas' })
  listLeads() {
    return this.service.listLeads();
  }

  @Patch('leads/:id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.CONTENT_MANAGER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Atualiza o status de atendimento de um orçamento' })
  updateLeadStatus(
    @Param('id') id: string,
    @Body() dto: UpdateLeadStatusDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.service.updateLeadStatus(id, dto.status, user.id);
  }

  @Delete('leads/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Remove dados pessoais de um orçamento (LGPD — somente ADMIN)' })
  deleteLead(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.service.deleteLead(id, user.id);
  }
}
