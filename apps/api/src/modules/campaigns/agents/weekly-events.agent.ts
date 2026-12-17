import { Injectable } from '@nestjs/common';
import { EventsRepository } from '../../events/events.repository';

export interface SelectedWeeklyEvent {
  id: string;
  title: string;
  category: string;
  description: string | null;
  startAt: string;
  endAt: string;
  location: string | null;
  highlight: boolean;
}

export interface WeeklyEventsAgentOutput {
  weekStart: Date;
  weekEnd: Date;
  events: SelectedWeeklyEvent[];
  categories: string[];
}

@Injectable()
export class WeeklyEventsAgent {
  constructor(private readonly eventsRepository: EventsRepository) {}

  async run(referenceDate = new Date()): Promise<WeeklyEventsAgentOutput> {
    const { weekStart, weekEnd } = this.getMondayToSundayWindow(referenceDate);

    let rawEvents = await this.eventsRepository.findEventsInRange(weekStart, weekEnd);

    // Se não houver eventos na janela estrita de seg-dom, busca próximos 14 dias confirmados
    if (rawEvents.length === 0) {
      const extendedEnd = new Date(referenceDate);
      extendedEnd.setDate(referenceDate.getDate() + 14);
      rawEvents = await this.eventsRepository.findEventsInRange(referenceDate, extendedEnd);
    }

    const events: SelectedWeeklyEvent[] = rawEvents.slice(0, 6).map((event, idx) => ({
      id: event.id,
      title: event.title,
      category: event.category ?? 'Evento',
      description: event.description,
      startAt: event.startAt.toISOString(),
      endAt: event.endAt.toISOString(),
      location: event.location,
      highlight: idx < 3,
    }));

    const categories = Array.from(new Set(events.map((e) => e.category)));

    return {
      weekStart,
      weekEnd,
      events,
      categories,
    };
  }

  private getMondayToSundayWindow(date: Date): { weekStart: Date; weekEnd: Date } {
    const current = new Date(date);
    const dayOfWeek = current.getDay(); // 0 = Dom, 1 = Seg
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

    const weekStart = new Date(current);
    weekStart.setDate(current.getDate() + diffToMonday);
    weekStart.setHours(0, 0, 0, 0);

    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);
    weekEnd.setHours(23, 59, 59, 999);

    return { weekStart, weekEnd };
  }
}
