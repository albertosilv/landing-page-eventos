import { z } from 'zod';
import { CampaignStatus, EventStatus, UserRole } from './enums';

export const LeadRequestSchema = z.object({
  name: z.string().min(2, 'Informe seu nome completo'),
  email: z.string().email('Informe um e-mail válido'),
  phone: z.string().optional(),
  eventType: z.string().optional(),
  message: z.string().min(10, 'Descreva brevemente o evento desejado'),
});

export type LeadRequestDto = z.infer<typeof LeadRequestSchema>;

export interface CompanyProfileDto {
  id: string;
  name: string;
  logoUrl: string | null;
  tagline: string;
  aboutText: string;
  differentials: string[];
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  socialLinks: {
    youtube?: string;
    instagram?: string;
    linkedin?: string;
  };
  brandIdentity: {
    primaryColor: string;
    secondaryColor: string;
    toneOfVoice: string;
    visualGuidelines: string;
  };
}

export interface EventCardDto {
  id: string;
  externalId: string;
  title: string;
  description: string | null;
  category: string | null;
  startAt: string;
  endAt: string;
  location: string | null;
  imageUrl: string | null;
  externalLink: string | null;
  status: EventStatus;
}

export interface HeroCampaignDto {
  id: string;
  weekStart: string;
  weekEnd: string;
  title: string;
  subtitle: string;
  summary: string | null;
  ctaText: string;
  ctaUrl: string;
  imageUrlDesktop: string;
  imageUrlMobile: string | null;
  status: CampaignStatus;
  isActiveHero: boolean;
  publishedAt: string | null;
}

export interface AuthUserDto {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}
