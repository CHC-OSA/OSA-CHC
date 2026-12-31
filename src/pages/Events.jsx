import PageHero from "../components/layout/PageHero";
import { EventCardWithPhoto } from "../components/events/EventCard";
import { EVENTS } from "../data/events";

export default function Events() {
  return (
    <>
      <PageHero title="சங்க நிகழ்வுகள்" />
      <div className="container page-body">
        <div className="news-list">
          {EVENTS.map((event) => (
            <EventCardWithPhoto key={event.id} event={event} />
          ))}
        </div>
      </div>
    </>
  );
}
