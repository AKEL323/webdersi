
import api from "./client";
import type {
  CampusEvent,
  Category,
  EventPayload,
} from "../types/api";

// Etkinlik listesini arama ve kategori parametreleriyle getirir.
export async function getEvents(
  search = "",
  category: Category | ""
): Promise<CampusEvent[]> {
  const response = await api.get<CampusEvent[]>("/events", {
    params: {
      ...(search.trim() ? { search: search.trim() } : {}),
      ...(category ? { category } : {}),
    },
  });

  return response.data;
}

// Yaklaşan etkinlikleri getirir.
export async function getUpcomingEvents(): Promise<CampusEvent[]> {
  const response = await api.get<CampusEvent[]>("/events/upcoming");
  return response.data;
}

// ID ile tek etkinliği getirir.
export async function getEventById(id: string): Promise<CampusEvent> {
  const response = await api.get<CampusEvent>(`/events/${id}`);
  return response.data;
}

// Yeni etkinlik oluşturur.
export async function createEvent(
  event: EventPayload
): Promise<CampusEvent> {
  const response = await api.post<CampusEvent>("/events", event);
  return response.data;
}

// Etkinliği günceller.
export async function updateEvent(
  id: string,
  event: Partial<EventPayload>
): Promise<CampusEvent> {
  const response = await api.patch<CampusEvent>(
    `/events/${id}`,
    event
  );

  return response.data;
}

// Etkinliği siler.
export async function deleteEvent(id: string): Promise<void> {
  await api.delete(`/events/${id}`);
}
