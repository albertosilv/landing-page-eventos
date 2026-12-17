import { Injectable } from '@nestjs/common';
import { CampaignStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../../common/prisma/prisma.service';
import {
  CreateGalleryItemDto,
  CreateLeadRequestDto,
  CreateServiceItemDto,
  UpdateCompanyProfileDto,
  UpdateGalleryItemDto,
  UpdateServiceItemDto,
} from './dto/institutional.dto';

@Injectable()
export class InstitutionalRepository {
  constructor(private readonly prisma: PrismaService) {}

  findCompanyProfile() {
    return this.prisma.companyProfile.findFirst();
  }

  async upsertCompanyProfile(dto: UpdateCompanyProfileDto) {
    const existing = await this.prisma.companyProfile.findFirst();
    const data = {
      name: dto.name,
      logoUrl: dto.logoUrl ?? null,
      tagline: dto.tagline,
      aboutText: dto.aboutText,
      differentialsJson: dto.differentials as Prisma.InputJsonValue,
      phone: dto.phone,
      whatsapp: dto.whatsapp,
      email: dto.email,
      address: dto.address,
      socialLinksJson: (dto.socialLinks ?? {}) as Prisma.InputJsonValue,
      brandIdentityJson: (dto.brandIdentity ?? {}) as Prisma.InputJsonValue,
    };

    if (existing) {
      return this.prisma.companyProfile.update({
        where: { id: existing.id },
        data,
      });
    }

    return this.prisma.companyProfile.create({ data });
  }

  findServices(onlyActive = false) {
    return this.prisma.serviceItem.findMany({
      where: onlyActive ? { active: true } : undefined,
      orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
    });
  }

  findServiceById(id: string) {
    return this.prisma.serviceItem.findUnique({ where: { id } });
  }

  createService(dto: CreateServiceItemDto) {
    return this.prisma.serviceItem.create({
      data: {
        title: dto.title,
        description: dto.description,
        icon: dto.icon ?? 'sparkles',
        order: dto.order ?? 0,
        active: dto.active ?? true,
      },
    });
  }

  updateService(id: string, dto: UpdateServiceItemDto) {
    return this.prisma.serviceItem.update({
      where: { id },
      data: dto,
    });
  }

  deleteService(id: string) {
    return this.prisma.serviceItem.delete({ where: { id } });
  }

  findGallery(onlyActive = false) {
    return this.prisma.galleryItem.findMany({
      where: onlyActive ? { active: true } : undefined,
      orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
    });
  }

  findGalleryById(id: string) {
    return this.prisma.galleryItem.findUnique({ where: { id } });
  }

  createGalleryItem(dto: CreateGalleryItemDto) {
    return this.prisma.galleryItem.create({
      data: {
        title: dto.title,
        caption: dto.caption,
        imageUrl: dto.imageUrl,
        order: dto.order ?? 0,
        active: dto.active ?? true,
      },
    });
  }

  updateGalleryItem(id: string, dto: UpdateGalleryItemDto) {
    return this.prisma.galleryItem.update({
      where: { id },
      data: dto,
    });
  }

  deleteGalleryItem(id: string) {
    return this.prisma.galleryItem.delete({ where: { id } });
  }

  findActiveHeroCampaign() {
    return this.prisma.campaign.findFirst({
      where: { isActiveHero: true, status: CampaignStatus.PUBLISHED },
      orderBy: { publishedAt: 'desc' },
    });
  }

  createLead(dto: CreateLeadRequestDto) {
    return this.prisma.leadRequest.create({
      data: {
        name: dto.name,
        email: dto.email,
        phone: dto.phone,
        eventType: dto.eventType,
        message: dto.message,
      },
    });
  }

  findLeads() {
    return this.prisma.leadRequest.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  findLeadById(id: string) {
    return this.prisma.leadRequest.findUnique({ where: { id } });
  }

  updateLeadStatus(id: string, status: string) {
    return this.prisma.leadRequest.update({
      where: { id },
      data: { status },
    });
  }

  deleteLead(id: string) {
    return this.prisma.leadRequest.delete({ where: { id } });
  }
}
