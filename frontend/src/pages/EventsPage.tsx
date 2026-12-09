
import { useEffect, useState } from "react";

import { useEvents } from "../context/EventContext";
import type { Category } from "../types/api";

import EventFilter from "../components/events/EventFilter";
import EventList from "../components/events/EventList";

const categories: Category[] = [
  "Seminer",
  "Atölye",
  "Söyleşi",
  "Yarışma",
];

function EventsPage() {
  const {
    events,
    loading,
    error,
    loadEvents,
  } = useEvents();

  const [searchText, setSearchText] = useState("");
  const [category, setCategory] = useState<Category | "">("");

  useEffect(() => {
    void loadEvents(searchText, category);
  }, [searchText, category, loadEvents]);

  return (
    <>
      <EventFilter
        searchText={searchText}
        category={category}
        categories={categories}
        onSearchChange={setSearchText}
        onCategoryChange={setCategory}
      />

      {loading && <p role="status">Yükleniyor...</p>}

      {error && (
        <p className="hata" role="alert">
          {error}
        </p>
      )}

      {!loading && !error && (
        <>
          <p className="sonuc" aria-live="polite">
            {events.length === 0
              ? searchText || category
                ? "Aramanıza uygun etkinlik bulunamadı."
                : "Henüz etkinlik yok."
              : `${events.length} etkinlik listeleniyor.`}
          </p>

          <section className="kart-izgarasi uclu-grid">
            <EventList
              events={events}
              emptyText={
                searchText || category
                  ? "Aramanıza uygun etkinlik bulunamadı."
                  : "Henüz etkinlik yok."
              }
            />
          </section>
        </>
      )}
    </>
  );
}

export default EventsPage;
