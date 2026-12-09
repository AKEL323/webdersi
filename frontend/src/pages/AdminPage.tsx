
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { useEvents } from "../context/EventContext";

import { getApiErrorMessage } from "../api/client";
import { formatDate } from "../utils/format-date";

function AdminPage() {
  const { user } = useAuth();
  const { events, loading, error, loadEvents, deleteEvent } = useEvents();
  const navigate = useNavigate();

  const [actionError, setActionError] = useState("");

  // Yönetim sayfası açılınca güncel listeyi API'den getir.
  useEffect(() => {
    void loadEvents();
  }, [loadEvents]);

  async function handleDelete(id: string, title: string) {
    const confirmed = window.confirm(
      `"${title}" etkinliğini silmek istediğinize emin misiniz?`
    );

    if (!confirmed) return;

    setActionError("");

    try {
      await deleteEvent(id);
    } catch (requestError) {
      setActionError(getApiErrorMessage(requestError));
    }
  }

  return (
    <>
      <h2>Etkinlik Yönetimi</h2>

      <p>
        Hoş geldiniz, <strong>{user?.name}</strong>.
      </p>

      <p>
        <Link to="/etkinlik-ekle">Yeni etkinlik ekle</Link>
      </p>

      {actionError && (
        <p className="hata" role="alert">
          {actionError}
        </p>
      )}

      {loading && <p role="status">Yükleniyor...</p>}

      {error && (
        <p className="hata" role="alert">
          {error}
        </p>
      )}

      {!loading && !error && (
        <section className="kart-izgarasi">
          {events.length === 0 ? (
            <p className="bulunamadi">Henüz etkinlik yok.</p>
          ) : (
            events.map((event) => {
              const isOwner = user?._id === event.owner;

              return (
                <article className="kart" key={event._id}>
                  <span className="kategori">{event.category}</span>

                  <h3>{event.title}</h3>

                  <p>
                    <strong>Tarih:</strong> {formatDate(event.date)}
                  </p>

                  <p>
                    <strong>Saat:</strong> {event.time}
                  </p>

                  <p>
                    <strong>Yer:</strong> {event.location}
                  </p>

                  {isOwner ? (
                    <div className="buton-grubu">
                      <button
                        type="button"
                        onClick={() =>
                          navigate(`/etkinlik-guncelle/${event._id}`)
                        }
                      >
                        Düzenle
                      </button>

                      <button
                        type="button"
                        className="ikincil"
                        onClick={() =>
                          void handleDelete(event._id, event.title)
                        }
                      >
                        Sil
                      </button>
                    </div>
                  ) : (
                    <p>Bu etkinlik başka bir kullanıcıya ait.</p>
                  )}

                  <p>
                    <Link to={`/etkinlik/${event._id}`}>
                      Detayları gör
                    </Link>
                  </p>
                </article>
              );
            })
          )}
        </section>
      )}
    </>
  );
}

export default AdminPage;
