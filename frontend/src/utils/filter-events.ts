
import type {
  Category,
  CampusEvent,
} from "../types/api";

// Etkinliği MongoDB kimliğiyle bulur.
export function findEventById(
  list: CampusEvent[],
  id: string
): CampusEvent | undefined {
  return list.find((event) => event._id === id);
}

// Kategori seçeneklerini etkinlik listesinden çıkarır.
export function getEventCategories(
  list: CampusEvent[]
): Category[] {
  return [...new Set(list.map((event) => event.category))];
}
