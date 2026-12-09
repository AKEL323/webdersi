
import { Link } from "react-router-dom";

import type { CampusEvent } from "../../types/api";
import { formatDate } from "../../utils/format-date";

interface EventCardProps {
  event: CampusEvent;
}

function EventCard({ event }: EventCardProps) {
  return (
    <article className="kart">
      <span className="kategori">{event.category}</span>

      <h2>{event.title}</h2>

      <p>
        <strong>Tarih:</strong> {formatDate(event.date)}
      </p>

      <p>
        <strong>Saat:</strong> {event.time}
      </p>

      <p>
        <strong>Yer:</strong> {event.location}
      </p>

      <p>{event.description}</p>

      <Link to={`/etkinlik/${event._id}`}>
        Detayları gör
      </Link>
    </article>
  );
}

export default EventCard;
