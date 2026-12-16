import { PrismaClient, UserRole, CampaignStatus, IntegrationProvider } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Iniciando seed do banco de dados...');

  const adminPasswordHash = await bcrypt.hash('admin123', 10);
  const managerPasswordHash = await bcrypt.hash('gestor123', 10);

  await prisma.user.upsert({
    where: { email: 'admin@eventos.com' },
    update: {},
    create: {
      name: 'Administrador Principal',
      email: 'admin@eventos.com',
      passwordHash: adminPasswordHash,
      role: UserRole.ADMIN,
    },
  });

  await prisma.user.upsert({
    where: { email: 'gestor@eventos.com' },
    update: {},
    create: {
      name: 'Gestor de Conteúdo',
      email: 'gestor@eventos.com',
      passwordHash: managerPasswordHash,
      role: UserRole.CONTENT_MANAGER,
    },
  });

  const existingCompany = await prisma.companyProfile.findFirst();
  if (!existingCompany) {
    await prisma.companyProfile.create({
      data: {
        name: 'SuaEmpresa Eventos',
        tagline: 'Conectando pessoas, ideias e experiências através de eventos memoráveis.',
        aboutText:
          'Somos uma empresa especializada na concepção, planejamento e execução de eventos corporativos, congressos, feiras de negócios, festivais e experiências ao vivo. Combinamos produção técnica de excelência, curadoria criativa e tecnologia para transformar cada encontro em um marco inesquecível.',
        differentialsJson: [
          'Mais de 10 anos produzindo eventos de pequeno, médio e grande porte',
          'Equipe multidisciplinar com coordenação técnica dedicada 24/7',
          'Estrutura audiovisual de última geração e gestão integrada de inscrições',
          'Comunicação digital automatizada com agenda em tempo real e campanhas inteligentes',
        ],
        phone: '(83) 99999-4321',
        whatsapp: '5583999994321',
        email: 'contato@suaempresa.com.br',
        address: 'Av. dos Eventos, 123 — Campina Grande / PB',
        socialLinksJson: {
          youtube: 'https://www.youtube.com',
          instagram: 'https://www.instagram.com',
          linkedin: 'https://www.linkedin.com',
        },
        brandIdentityJson: {
          primaryColor: '#4f46e5',
          secondaryColor: '#7c3aed',
          toneOfVoice: 'Inspirador, moderno, profissional e acolhedor',
          visualGuidelines:
            'Iluminação cinematográfica de palco em tons de azul índigo, violeta e magenta, público vibrante, estética premium sem textos incorporados na arte.',
        },
      },
    });
  }

  const servicesCount = await prisma.serviceItem.count();
  if (servicesCount === 0) {
    await prisma.serviceItem.createMany({
      data: [
        {
          title: 'Congressos',
          description:
            'Planejamento completo de trilhas acadêmicas e corporativas, credenciamento, palco principal e transmissão ao vivo.',
          icon: 'presentation',
          order: 1,
        },
        {
          title: 'Feiras de Negócios',
          description:
            'Montagem de estandes, curadoria de expositores, rodadas de negócios e sinalização interativa para alto fluxo.',
          icon: 'building',
          order: 2,
        },
        {
          title: 'Shows e Espetáculos',
          description:
            'Produção artística, sonorização de grande porte, iluminação cênica, segurança e operação de bilheteria.',
          icon: 'music',
          order: 3,
        },
        {
          title: 'Eventos Corporativos',
          description:
            'Convenções, lançamentos de produtos, workshops e confraternizações alinhados à identidade da sua marca.',
          icon: 'briefcase',
          order: 4,
        },
        {
          title: 'Festivais',
          description:
            'Experiências imersivas com múltiplos palcos, praça gastronômica, ativações de marca e gestão completa de público.',
          icon: 'sparkles',
          order: 5,
        },
      ],
    });
  }

  const galleryCount = await prisma.galleryItem.count();
  if (galleryCount === 0) {
    await prisma.galleryItem.createMany({
      data: [
        {
          title: 'Congresso de Inovação 2025',
          caption: 'Auditório principal com mais de 1.500 participantes',
          imageUrl:
            'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
          order: 1,
        },
        {
          title: 'Festival Luz & Som',
          caption: 'Palco principal com iluminação sincronizada',
          imageUrl:
            'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80',
          order: 2,
        },
        {
          title: 'Feira Tech Nordeste',
          caption: 'Área de exposições e networking entre startups',
          imageUrl:
            'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80',
          order: 3,
        },
        {
          title: 'Encontro Corporativo Summit',
          caption: 'Painel de liderança e transformação digital',
          imageUrl:
            'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=80',
          order: 4,
        },
      ],
    });
  }

  const campaignsCount = await prisma.campaign.count();
  if (campaignsCount === 0) {
    const now = new Date();
    const weekEnd = new Date(now);
    weekEnd.setDate(now.getDate() + 6);

    await prisma.campaign.create({
      data: {
        weekStart: now,
        weekEnd,
        title: 'Nossa Semana de Eventos',
        subtitle: 'Grandes encontros, experiências inesquecíveis!',
        summary: 'Confira a programação oficial de congressos, feiras e festivais desta semana.',
        ctaText: 'Confira a programação',
        ctaUrl: '#eventos',
        imageUrlDesktop:
          'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1600&q=80',
        status: CampaignStatus.PUBLISHED,
        isActiveHero: true,
        publishedAt: now,
      },
    });
  }

  const providers: IntegrationProvider[] = [
    IntegrationProvider.GOOGLE_CALENDAR,
    IntegrationProvider.YOUTUBE,
    IntegrationProvider.INSTAGRAM,
    IntegrationProvider.AI_SCHEDULER,
  ];

  for (const provider of providers) {
    await prisma.integrationConfig.upsert({
      where: { provider },
      update: {},
      create: {
        provider,
        enabled: false,
        itemsLimit: 6,
        cronExpression: provider === IntegrationProvider.AI_SCHEDULER ? '0 7 * * 1' : null,
        requireApproval: true,
      },
    });
  }

  console.log('Seed concluído com sucesso!');
}

main()
  .catch((error) => {
    console.error('Erro ao executar seed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
