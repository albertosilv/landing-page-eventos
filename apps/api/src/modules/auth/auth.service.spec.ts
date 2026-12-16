import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserRole } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  const mockPrisma = {
    user: {
      findUnique: jest.fn(),
    },
  } as unknown as PrismaService;

  const mockJwt = {
    signAsync: jest.fn(),
  } as unknown as JwtService;

  const mockAudit = {
    log: jest.fn(),
  } as unknown as AuditService;

  let service: AuthService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new AuthService(mockPrisma, mockJwt, mockAudit);
  });

  it('deve autenticar usuário válido e registrar auditoria', async () => {
    const hash = await bcrypt.hash('admin123', 6);
    (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue({
      id: 'user-1',
      name: 'Admin',
      email: 'admin@eventos.com',
      passwordHash: hash,
      role: UserRole.ADMIN,
      active: true,
    });
    (mockJwt.signAsync as jest.Mock).mockResolvedValue('jwt-token');

    const result = await service.login({ email: 'admin@eventos.com', password: 'admin123' });

    expect(result.accessToken).toBe('jwt-token');
    expect(result.user.role).toBe(UserRole.ADMIN);
    expect(mockAudit.log).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'LOGIN', entity: 'User', entityId: 'user-1' }),
    );
  });

  it('deve rejeitar senha incorreta com UnauthorizedException', async () => {
    const hash = await bcrypt.hash('admin123', 6);
    (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue({
      id: 'user-1',
      email: 'admin@eventos.com',
      passwordHash: hash,
      role: UserRole.ADMIN,
      active: true,
    });

    await expect(
      service.login({ email: 'admin@eventos.com', password: 'wrong-password' }),
    ).rejects.toThrow(UnauthorizedException);
  });
});
