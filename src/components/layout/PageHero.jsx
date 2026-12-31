import { Link } from "react-router";
import { ArrowLeft02Icon } from "@hugeicons/core-free-icons";
import Icon from "../ui/Icon";

// `compact` is for pages with nothing below the heading.
export default function PageHero({ eyebrow, title, lead, back, compact = false, children }) {
  return (
    <header className={`page-hero${compact ? " page-hero-compact" : ""}`}>
      <div className="container page-hero-inner">
        {back && (
          <Link to={back.to} className="page-back">
            <Icon icon={ArrowLeft02Icon} /> {back.label}
          </Link>
        )}
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        {lead && <p className="page-hero-lead">{lead}</p>}
        {children}
      </div>
    </header>
  );
}
