import PageHero from "../components/layout/PageHero";
import { DevelopmentCardWithPhoto } from "../components/developments/DevelopmentCard";
import { DEVELOPMENTS } from "../data/developments";

export default function Developments() {
  return (
    <>
      <PageHero title="பாடசாலை அபிவிருத்திப் பணிகள்" />
      <div className="container page-body">
        <div className="news-list">
          {DEVELOPMENTS.map((development) => (
            <DevelopmentCardWithPhoto key={development.id} development={development} />
          ))}
        </div>
      </div>
    </>
  );
}
