import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  @Get()
  @ApiOperation({ summary: 'Verifica a saúde da API' })
  check() {
    return {
      status: 'ok',
      service: '@eventos/api',
      timestamp: new Date().toISOString(),
    };
  }
}
