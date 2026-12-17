import { Injectable, NotFoundException } from '@nestjs/common';
import { AuditService } from '../audit/audit.service';
import {
  CreateGalleryItemDto,
  CreateLeadRequestDto,
  CreateServiceItemDto,
  UpdateCompanyProfileDto,
  UpdateGalleryItemDto,
  UpdateServiceItemDto,
} from './dto/institutional.dto';
import { InstitutionalRepository } from './institutional.repository';

@Injectable()
export class InstitutionalService {
  constructor(
    private readonly repository: InstitutionalRepository,
    private readonly auditService: AuditService,
  ) {}

  async getLandingData() {
    const [company, services, gallery, activeHero] = await Promise.all([
      this.repository.findCompanyProfile(),
      this.repository.findServices(true),
      this.repository.findGallery(true),
      this.repository.findActiveHeroCampaign(),
    ]);

    return {
      company: company
        ? {
            id: company.id,
            name: company.name,
            logoUrl: company.logoUrl,
            tagline: company.tagline,
            aboutText: company.aboutText,
            differentials: Array.isArray(company.differentialsJson)
              ? company.differentialsJson
              : [],
            phone: company.phone,
            whatsapp: company.whatsapp,
            email: company.email,
            address: company.address,
            socialLinks: company.socialLinksJson ?? {},
            brandIdentity: company.brandIdentityJson ?? {},
          }
        : null,
      services,
      gallery,
      activeHero,
    };
  }

  async updateCompany(dto: UpdateCompanyProfileDto, userId: string) {
    const updated = await this.repository.upsertCompanyProfile(dto);
    await this.auditService.log({
      userId,
      action: 'UPDATE_COMPANY_PROFILE',
      entity: 'CompanyProfile',
      entityId: updated.id,
      payload: { name: updated.name },
    });
    return updated;
  }

  listServices(onlyActive = false) {
    return this.repository.findServices(onlyActive);
  }

  async createService(dto: CreateServiceItemDto, userId: string) {
    const created = await this.repository.createService(dto);
    await this.auditService.log({
      userId,
      action: 'CREATE_SERVICE',
      entity: 'ServiceItem',
      entityId: created.id,
      payload: { title: created.title },
    });
    return created;
  }

  async updateService(id: string, dto: UpdateServiceItemDto, userId: string) {
    const existing = await this.repository.findServiceById(id);
    if (!existing) {
      throw new NotFoundException('Serviço não encontrado.');
    }

    const updated = await this.repository.updateService(id, dto);
    await this.auditService.log({
      userId,
      action: 'UPDATE_SERVICE',
      entity: 'ServiceItem',
      entityId: id,
      payload: { title: updated.title },
    });
    return updated;
  }

  async deleteService(id: string, userId: string) {
    const existing = await this.repository.findServiceById(id);
    if (!existing) {
      throw new NotFoundException('Serviço não encontrado.');
    }

    await this.repository.deleteService(id);
    await this.auditService.log({
      userId,
      action: 'DELETE_SERVICE',
      entity: 'ServiceItem',
      entityId: id,
      payload: { title: existing.title },
    });
    return { deleted: true };
  }

  listGallery(onlyActive = false) {
    return this.repository.findGallery(onlyActive);
  }

  async createGalleryItem(dto: CreateGalleryItemDto, userId: string) {
    const created = await this.repository.createGalleryItem(dto);
    await this.auditService.log({
      userId,
      action: 'CREATE_GALLERY_ITEM',
      entity: 'GalleryItem',
      entityId: created.id,
      payload: { title: created.title },
    });
    return created;
  }

  async updateGalleryItem(id: string, dto: UpdateGalleryItemDto, userId: string) {
    const existing = await this.repository.findGalleryById(id);
    if (!existing) {
      throw new NotFoundException('Item da galeria não encontrado.');
    }

    const updated = await this.repository.updateGalleryItem(id, dto);
    await this.auditService.log({
      userId,
      action: 'UPDATE_GALLERY_ITEM',
      entity: 'GalleryItem',
      entityId: id,
      payload: { title: updated.title },
    });
    return updated;
  }

  async deleteGalleryItem(id: string, userId: string) {
    const existing = await this.repository.findGalleryById(id);
    if (!existing) {
      throw new NotFoundException('Item da galeria não encontrado.');
    }

    await this.repository.deleteGalleryItem(id);
    await this.auditService.log({
      userId,
      action: 'DELETE_GALLERY_ITEM',
      entity: 'GalleryItem',
      entityId: id,
      payload: { title: existing.title },
    });
    return { deleted: true };
  }

  createLead(dto: CreateLeadRequestDto) {
    return this.repository.createLead(dto);
  }

  listLeads() {
    return this.repository.findLeads();
  }

  async updateLeadStatus(id: string, status: string, userId: string) {
    const existing = await this.repository.findLeadById(id);
    if (!existing) {
      throw new NotFoundException('Solicitação de orçamento não encontrada.');
    }

    const updated = await this.repository.updateLeadStatus(id, status);
    await this.auditService.log({
      userId,
      action: 'UPDATE_LEAD_STATUS',
      entity: 'LeadRequest',
      entityId: id,
      payload: { status },
    });
    return updated;
  }

  async deleteLead(id: string, userId: string) {
    const existing = await this.repository.findLeadById(id);
    if (!existing) {
      throw new NotFoundException('Solicitação de orçamento não encontrada.');
    }

    await this.repository.deleteLead(id);
    await this.auditService.log({
      userId,
      action: 'DELETE_LEAD_LGPD',
      entity: 'LeadRequest',
      entityId: id,
      payload: { reason: 'LGPD_ERASURE' },
    });
    return { deleted: true };
  }
}
