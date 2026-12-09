
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  createEvent as createEventRequest,
  deleteEvent as deleteEventRequest,
  getEvents,
  updateEvent as updateEventRequest,
} from "../api/event-service";

import { getApiErrorMessage } from "../api/client";

import type {
  CampusEvent,
  Category,
  EventPayload,
} from "../types/api";

export type EventInput = EventPayload;

interface EventContextType {
  events: CampusEvent[];
  loading: boolean;
  error: string;
  loadEvents: (
    search?: string,
    category?: Category | ""
  ) => Promise<void>;
  addEvent: (event: EventInput) => Promise<CampusEvent>;
  updateEvent: (
    id: string,
    event: Partial<EventInput>
  ) => Promise<CampusEvent>;
  deleteEvent: (id: string) => Promise<void>;
}

const EventContext = createContext<EventContextType | undefined>(
  undefined
);

interface EventProviderProps {
  children: ReactNode;
}

export function EventProvider({ children }: EventProviderProps) {
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Etkinlikleri backend'den getirir.
  const loadEvents = useCallback(
    async (
      search = "",
      category: Category | "" = ""
    ): Promise<void> => {
      setLoading(true);
      setError("");

      try {
        const data = await getEvents(search, category);
        setEvents(data);
      } catch (requestError) {
        setError(getApiErrorMessage(requestError));
        setEvents([]);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // Uygulama açıldığında etkinlik listesini yükler.
  useEffect(() => {
    void loadEvents();
  }, [loadEvents]);

  // Yeni etkinliği backend'e kaydeder.
  async function addEvent(
    eventData: EventInput
  ): Promise<CampusEvent> {
    const createdEvent = await createEventRequest(eventData);

    setEvents((currentEvents) => [
      ...currentEvents,
      createdEvent,
    ]);

    return createdEvent;
  }

  // Etkinliği backend'de günceller.
  async function updateEvent(
    id: string,
    eventData: Partial<EventInput>
  ): Promise<CampusEvent> {
    const updatedEvent = await updateEventRequest(id, eventData);

    setEvents((currentEvents) =>
      currentEvents.map((event) =>
        event._id === id ? updatedEvent : event
      )
    );

    return updatedEvent;
  }

  // Etkinliği backend'den siler.
  async function deleteEvent(id: string): Promise<void> {
    await deleteEventRequest(id);

    setEvents((currentEvents) =>
      currentEvents.filter((event) => event._id !== id)
    );
  }

  return (
    <EventContext.Provider
      value={{
        events,
        loading,
        error,
        loadEvents,
        addEvent,
        updateEvent,
        deleteEvent,
      }}
    >
      {children}
    </EventContext.Provider>
  );
}

export function useEvents(): EventContextType {
  const context = useContext(EventContext);

  if (!context) {
    throw new Error(
      "useEvents, EventProvider içerisinde kullanılmalıdır."
    );
  }

  return context;
}
