import { Module } from '@nestjs/common';
import { GoogleCalendarAdapter } from './adapters/google-calendar.adapter';
import { EventsController } from './events.controller';
import { EventsRepository } from './events.repository';
import { EventsService } from './events.service';
import { CALENDAR_PROVIDER_PORT } from './ports/calendar-provider.port';

@Module({
  controllers: [EventsController],
  providers: [
    EventsRepository,
    EventsService,
    {
      provide: CALENDAR_PROVIDER_PORT,
      useClass: GoogleCalendarAdapter,
    },
  ],
  exports: [EventsService, EventsRepository],
})
export class EventsModule {}
