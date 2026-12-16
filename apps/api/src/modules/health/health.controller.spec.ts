import { HealthController } from './health.controller';

describe('HealthController', () => {
  it('deve retornar status ok', () => {
    const controller = new HealthController();
    const result = controller.check();

    expect(result.status).toBe('ok');
    expect(result.service).toBe('@eventos/api');
    expect(typeof result.timestamp).toBe('string');
  });
});
