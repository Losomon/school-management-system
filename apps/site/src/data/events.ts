/** Upcoming public events. Empty until the school confirms real dates; never invent events. */
export interface SchoolEvent {
  date: string;
  title: string;
  text?: string;
}
export const EVENTS: SchoolEvent[] = [];
