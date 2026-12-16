import { NotFoundException } from '@nestjs/common';
import { AuditService } from '../audit/audit.service';
import { InstitutionalRepository } from './institutional.repository';
import { InstitutionalService } from './institutional.service';

describe('InstitutionalService', () => {
  const mockRepository = {
    findCompanyProfile: jest.fn(),
    findServices: jest.fn(),
    findGallery: jest.fn(),
    findActiveHeroCampaign: jest.fn(),
    findServiceById: jest.fn(),
    createService: jest.fn(),
    deleteService: jest.fn(),
  } as unknown as InstitutionalRepository;

  const mockAudit = {
    log: jest.fn(),
  } as unknown as AuditService;

  let service: InstitutionalService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new InstitutionalService(mockRepository, mockAudit);
  });

  it('deve consolidar dados públicos da landing page', async () => {
    (mockRepository.findCompanyProfile as jest.Mock).mockResolvedValue({
      id: 'c1',
      name: 'SuaEmpresa Eventos',
      logoUrl: null,
      tagline: 'Tagline',
      aboutText: 'Sobre',
      differentialsJson: ['Diferencial 1'],
      phone: '83 99999-9999',
      whatsapp: '5583999999999',
      email: 'contato@eventos.com',
      address: 'Rua A, 10',
      socialLinksJson: {},
      brandIdentityJson: {},
    });
    (mockRepository.findServices as jest.Mock).mockResolvedValue([{ id: 's1', title: 'Shows' }]);
    (mockRepository.findGallery as jest.Mock).mockResolvedValue([]);
    (mockRepository.findActiveHeroCampaign as jest.Mock).mockResolvedValue(null);

    const data = await service.getLandingData();

    expect(data.company?.name).toBe('SuaEmpresa Eventos');
    expect(data.company?.differentials).toEqual(['Diferencial 1']);
    expect(data.services).toHaveLength(1);
  });

  it('deve lançar NotFoundException ao excluir serviço inexistente', async () => {
    (mockRepository.findServiceById as jest.Mock).mockResolvedValue(null);

    await expect(service.deleteService('inexistente', 'user-1')).rejects.toThrow(NotFoundException);
  });
});
