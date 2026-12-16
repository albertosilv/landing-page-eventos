export interface CompanyData {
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
    primaryColor?: string;
    secondaryColor?: string;
    toneOfVoice?: string;
    visualGuidelines?: string;
  };
}

export interface ServiceData {
  id: string;
  title: string;
  description: string;
  icon: string;
  order: number;
  active: boolean;
}

export interface GalleryData {
  id: string;
  title: string;
  caption: string | null;
  imageUrl: string;
  order: number;
  active: boolean;
}

export interface HeroCampaignData {
  id: string;
  title: string;
  subtitle: string;
  summary: string | null;
  ctaText: string;
  ctaUrl: string;
  imageUrlDesktop: string;
  imageUrlMobile: string | null;
}

export interface LandingData {
  company: CompanyData;
  services: ServiceData[];
  gallery: GalleryData[];
  activeHero: HeroCampaignData;
}

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') ?? 'http://localhost:3001/api';

export const FALLBACK_LANDING_DATA: LandingData = {
  company: {
    id: 'fallback',
    name: 'SuaEmpresa Eventos',
    logoUrl: null,
    tagline: 'Conectando pessoas, ideias e experiências através de eventos memoráveis.',
    aboutText:
      'Somos uma empresa especializada na concepção, planejamento e execução de eventos corporativos, congressos, feiras de negócios, festivais e experiências ao vivo. Combinamos produção técnica de excelência, curadoria criativa e tecnologia para transformar cada encontro em um marco inesquecível.',
    differentials: [
      'Mais de 10 anos produzindo eventos de pequeno, médio e grande porte',
      'Equipe multidisciplinar com coordenação técnica dedicada 24/7',
      'Estrutura audiovisual de última geração e gestão integrada de inscrições',
      'Comunicação digital automatizada com agenda em tempo real e campanhas inteligentes',
    ],
    phone: '(83) 99999-4321',
    whatsapp: '5583999994321',
    email: 'contato@suaempresa.com.br',
    address: 'Av. dos Eventos, 123 — Campina Grande / PB',
    socialLinks: {
      youtube: 'https://www.youtube.com',
      instagram: 'https://www.instagram.com',
      linkedin: 'https://www.linkedin.com',
    },
    brandIdentity: {
      primaryColor: '#4f46e5',
      secondaryColor: '#7c3aed',
      toneOfVoice: 'Inspirador, moderno, profissional e acolhedor',
      visualGuidelines:
        'Iluminação cinematográfica em tons de índigo e violeta sem textos incorporados.',
    },
  },
  services: [
    {
      id: 'srv-1',
      title: 'Congressos',
      description:
        'Planejamento completo de trilhas acadêmicas e corporativas, credenciamento e transmissão ao vivo.',
      icon: 'presentation',
      order: 1,
      active: true,
    },
    {
      id: 'srv-2',
      title: 'Feiras de Negócios',
      description:
        'Montagem de estandes, curadoria de expositores, rodadas de negócios e sinalização interativa.',
      icon: 'building',
      order: 2,
      active: true,
    },
    {
      id: 'srv-3',
      title: 'Shows e Espetáculos',
      description:
        'Produção artística, sonorização de grande porte, iluminação cênica e operação completa.',
      icon: 'music',
      order: 3,
      active: true,
    },
    {
      id: 'srv-4',
      title: 'Eventos Corporativos',
      description:
        'Convenções, lançamentos de produtos, workshops e confraternizações alinhados à sua marca.',
      icon: 'briefcase',
      order: 4,
      active: true,
    },
    {
      id: 'srv-5',
      title: 'Festivais',
      description:
        'Experiências imersivas com múltiplos palcos, praça gastronômica e ativações de marca.',
      icon: 'sparkles',
      order: 5,
      active: true,
    },
  ],
  gallery: [
    {
      id: 'gal-1',
      title: 'Congresso de Inovação 2025',
      caption: 'Auditório principal com mais de 1.500 participantes',
      imageUrl:
        'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
      order: 1,
      active: true,
    },
    {
      id: 'gal-2',
      title: 'Festival Luz & Som',
      caption: 'Palco principal com iluminação sincronizada',
      imageUrl:
        'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80',
      order: 2,
      active: true,
    },
    {
      id: 'gal-3',
      title: 'Feira Tech Nordeste',
      caption: 'Área de exposições e networking entre startups',
      imageUrl:
        'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80',
      order: 3,
      active: true,
    },
    {
      id: 'gal-4',
      title: 'Encontro Corporativo Summit',
      caption: 'Painel de liderança e transformação digital',
      imageUrl:
        'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=80',
      order: 4,
      active: true,
    },
  ],
  activeHero: {
    id: 'hero-fallback',
    title: 'Nossa Semana de Eventos',
    subtitle: 'Grandes encontros, experiências inesquecíveis!',
    summary: 'Confira a programação oficial de congressos, feiras e festivais desta semana.',
    ctaText: 'Confira a programação',
    ctaUrl: '#eventos',
    imageUrlDesktop:
      'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1600&q=80',
    imageUrlMobile: null,
  },
};

export async function fetchLandingData(): Promise<LandingData> {
  try {
    const response = await fetch(`${API_URL}/institutional/landing`, {
      next: { revalidate: 30 },
    });

    if (!response.ok) {
      return FALLBACK_LANDING_DATA;
    }

    const data = (await response.json()) as Partial<LandingData>;

    return {
      company: data.company ?? FALLBACK_LANDING_DATA.company,
      services: data.services && data.services.length > 0 ? data.services : FALLBACK_LANDING_DATA.services,
      gallery: data.gallery && data.gallery.length > 0 ? data.gallery : FALLBACK_LANDING_DATA.gallery,
      activeHero: data.activeHero ?? FALLBACK_LANDING_DATA.activeHero,
    };
  } catch {
    // RNF03: Disponibilidade — falha na API não impede carregamento da landing page
    return FALLBACK_LANDING_DATA;
  }
}
