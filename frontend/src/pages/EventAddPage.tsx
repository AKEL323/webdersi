
import { useNavigate } from "react-router-dom";

import {
  useEvents,
  type EventInput,
} from "../context/EventContext";

import EventForm from "../components/forms/EventForm";

function EventAddPage() {
  const { addEvent } = useEvents();
  const navigate = useNavigate();

  async function handleSubmit(data: EventInput): Promise<void> {
    const newEvent = await addEvent(data);
    navigate(`/etkinlik/${newEvent._id}`);
  }

  return (
    <>
      <h2>Etkinlik Ekle</h2>

      <EventForm
        onSubmit={handleSubmit}
        submitLabel="Etkinliği kaydet"
      />
    </>
  );
}

export default EventAddPage;
