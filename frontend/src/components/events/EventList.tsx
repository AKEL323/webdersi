
import type { CampusEvent } from "../../types/api";
import EventCard from "./EventCard";

interface EventListProps {
  events: CampusEvent[];
  emptyText?: string;
}

function EventList({
  events,
  emptyText = "Etkinlik bulunamadı.",
}: EventListProps) {
  if (events.length === 0) {
    return <p className="bulunamadi">{emptyText}</p>;
  }

  return (
    <>
      {events.map((event) => (
        <EventCard key={event._id} event={event} />
      ))}
    </>
  );
}

export default EventList;
