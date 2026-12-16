import { Module } from '@nestjs/common';
import { InstitutionalController } from './institutional.controller';
import { InstitutionalRepository } from './institutional.repository';
import { InstitutionalService } from './institutional.service';

@Module({
  controllers: [InstitutionalController],
  providers: [InstitutionalRepository, InstitutionalService],
  exports: [InstitutionalService, InstitutionalRepository],
})
export class InstitutionalModule {}
