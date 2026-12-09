
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { getUpcomingEvents } from "../api/event-service";
import { getApiErrorMessage } from "../api/client";

import EventList from "../components/events/EventList";
import type { CampusEvent } from "../types/api";

function HomePage() {
  const [upcomingEvents, setUpcomingEvents] = useState<CampusEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadUpcomingEvents() {
      try {
        const data = await getUpcomingEvents();

        if (active) {
          setUpcomingEvents(data.slice(0, 2));
        }
      } catch (requestError) {
        if (active) {
          setError(getApiErrorMessage(requestError));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadUpcomingEvents();

    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <p>Fakültedeki etkinlikleri tek yerden takip edin.</p>

      <strong>Yaklaşan 2 etkinlik</strong>

      {loading && <p role="status">Yükleniyor...</p>}

      {error && (
        <p className="hata" role="alert">
          {error}
        </p>
      )}

      {!loading && !error && (
        <section className="kart-izgarasi ikili-grid">
          <EventList
            events={upcomingEvents}
            emptyText="Henüz etkinlik yok."
          />
        </section>
      )}

      <p>
        <Link to="/etkinlikler">Tüm etkinlikleri gör →</Link>
      </p>
    </>
  );
}

export default HomePage;
