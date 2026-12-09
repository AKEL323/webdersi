
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { useEvents } from "../context/EventContext";
import { getEventById } from "../api/event-service";
import { getApiErrorMessage } from "../api/client";

import type { CampusEvent } from "../types/api";
import EventDetail from "../components/events/EventDetail";

function EventDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { deleteEvent } = useEvents();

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

  async function handleDelete() {
    if (!event) {
      return;
    }

    const confirmed = window.confirm(
      `"${event.title}" etkinliğini silmek istediğinize emin misiniz?`
    );

    if (!confirmed) {
      return;
    }

    try {
      await deleteEvent(event._id);
      navigate("/etkinlikler");
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    }
  }

  if (loading) {
    return <p role="status">Yükleniyor...</p>;
  }

  if (error && !event) {
    return (
      <div className="hata" role="alert">
        <p>{error}</p>
        <Link to="/etkinlikler">Etkinlik listesine dön</Link>
      </div>
    );
  }

  return (
    <>
      {error && (
        <p className="hata" role="alert">
          {error}
        </p>
      )}

      <EventDetail
        event={event ?? undefined}
        onBack={() => navigate("/etkinlikler")}
        onEdit={(eventId) =>
          navigate(`/etkinlik-guncelle/${eventId}`)
        }
        onDelete={handleDelete}
      />
    </>
  );
}

export default EventDetailPage;
