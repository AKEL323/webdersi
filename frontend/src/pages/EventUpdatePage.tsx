
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import {
  useEvents,
  type EventInput,
} from "../context/EventContext";

import { useAuth } from "../context/AuthContext";
import { getEventById } from "../api/event-service";
import { getApiErrorMessage } from "../api/client";

import type { CampusEvent } from "../types/api";
import EventForm from "../components/forms/EventForm";

function EventUpdatePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { user } = useAuth();
  const { updateEvent } = useEvents();

  const [event, setEvent] = useState<CampusEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadEvent() {
      if (!id) {
        setError("Etkinlik kimliği bulunamadı.");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");

      try {
        const data = await getEventById(id);

        if (active) {
          setEvent(data);
        }
      } catch (requestError) {
        if (active) {
          setError(getApiErrorMessage(requestError));
          setEvent(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadEvent();

    return () => {
      active = false;
    };
  }, [id]);

  async function handleSubmit(data: EventInput): Promise<void> {
    if (!event) {
      return;
    }

    await updateEvent(event._id, data);
    navigate(`/etkinlik/${event._id}`);
  }

  if (loading) {
    return <p role="status">Yükleniyor...</p>;
  }

  if (error) {
    return (
      <div className="hata" role="alert">
        <p>{error}</p>
        <Link to="/etkinlikler">Etkinlik listesine dön</Link>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="hata">
        <p>Güncellenecek etkinlik bulunamadı.</p>
        <Link to="/etkinlikler">Etkinlik listesine dön</Link>
      </div>
    );
  }

  if (user?._id !== event.owner) {
    return (
      <div className="hata" role="alert">
        <p>Bu etkinlik size ait değil.</p>
        <Link to={`/etkinlik/${event._id}`}>
          Etkinlik detayına dön
        </Link>
      </div>
    );
  }

  return (
    <>
      <h2>Etkinlik Güncelle</h2>

      <EventForm
        key={event._id}
        initialEvent={event}
        onSubmit={handleSubmit}
        submitLabel="Değişiklikleri kaydet"
      />
    </>
  );
}

export default EventUpdatePage;
