import { Link } from "react-router";
import { ArrowRight02Icon } from "@hugeicons/core-free-icons";
import Icon from "../components/ui/Icon";
import Button from "../components/ui/Button";
import ImageSlider from "../components/ui/ImageSlider";
import { BUILDING, PHASES, getSiteUpdates } from "../data/building";
import { getRecentEvents } from "../data/events";
import { DEVELOPMENTS, getLatestEntry } from "../data/developments";
import "../styles/home.css";

// Each phase's updates are already ordered newest first.
const latest = PHASES.map((phase) => ({ phase, update: getSiteUpdates(phase.id)[0] }))
  .filter(({ update }) => update)
  .sort((a, b) => b.update.date.localeCompare(a.update.date))[0];

const completed = DEVELOPMENTS.filter((item) => item.status === "completed").slice(0, 3);

function MoreLink({ to, children }) {
  return (
    <Link to={to} className="link-arrow">
      {children} <Icon icon={ArrowRight02Icon} />
    </Link>
  );
}

export default function Home() {
  return (
    <div className="container home">
      <header className="home-intro">
        <div>
          <p className="home-school">சாவகச்சேரி இந்துக் கல்லூரி</p>
          <h1>பழைய மாணவர் ஆசிரியர் சங்கம்</h1>
          <p className="lead">
            1960ஆம் ஆண்டு நிறுவப்பட்ட எமது சங்கம், பழைய மாணவர்களையும் ஆசிரியர்களையும் ஒன்றிணைத்துக் கல்லூரியின் அபிவிருத்திப் பணிகளை முன்னெடுத்து வருகின்றது.
          </p>
          <div className="home-actions">
            <Button as="link" to="/join?view=register">உறுப்பினர் பதிவு</Button>
            <Link to="/join?view=receipt">பற்றுச்சீட்டுப் பதிவேற்றம்</Link>
          </div>
          <MoreLink to="/about">சங்கத்தின் வரலாறும் நோக்கமும்</MoreLink>
        </div>
        <ImageSlider />
      </header>

      <section className="home-building">
        <img
          src={latest?.update.photos[0] ?? BUILDING.image}
          alt={latest ? `கட்டுமானப் பணிகள் — ${latest.phase.title}` : "கட்டடத்தின் மாதிரித் தோற்றம்"}
          loading="lazy"
        />
        <div>
          <h2>{BUILDING.title}</h2>
          {latest && (
            <p className="home-date">
              {latest.phase.title} · <time dateTime={latest.update.date}>{latest.update.label}</time>
            </p>
          )}
          <p>{latest?.update.caption || latest?.phase.summary || BUILDING.lead}</p>
          <div className="home-links">
            <MoreLink to="/building">திட்டமும் நிதி நிலைமையும்</MoreLink>
            {latest && <MoreLink to={`/building/phase/${latest.phase.id}`}>கட்டுமானப் புகைப்படங்கள்</MoreLink>}
          </div>
        </div>
      </section>

      <div className="home-news">
        <section>
          <h2>சங்க நிகழ்வுகள்</h2>
          {getRecentEvents(3).map((event) => (
            <article key={event.id}>
              <Link className="home-event" to={`/events/${event.id}`}>
                <img src={event.image} alt="" loading="lazy" />
                <div>
                  <p className="home-date">{event.meta}</p>
                  <h3>{event.title}</h3>
                </div>
              </Link>
            </article>
          ))}
          <MoreLink to="/events">அனைத்து நிகழ்வுகள்</MoreLink>
        </section>

        {completed.length > 0 && (
          <section>
            <h2>நிறைவுற்ற பணிகள்</h2>
            {completed.map((item) => (
              <article key={item.id}>
                <p className="home-date">{getLatestEntry(item).date}</p>
                <h3><Link to={`/developments/${item.id}`}>{item.title}</Link></h3>
                <p className="home-summary">{item.summary}</p>
              </article>
            ))}
            <MoreLink to="/developments">அனைத்து அபிவிருத்திப் பணிகள்</MoreLink>
          </section>
        )}
      </div>
    </div>
  );
}
