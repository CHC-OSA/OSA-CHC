import { useEffect, useState } from "react";
import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import Icon from "./Icon";
import entranceGate from "../../assets/entrance-gate.jpg";
import technologicalFaculty from "../../assets/technological-faculty.jpg";
import facultyBlockRow from "../../assets/faculty-block-row.jpg";
import schoolRoadside from "../../assets/school-roadside.jpg";
import founderStatue from "../../assets/founder-statue.jpg";
import schoolFrontageDusk from "../../assets/school-frontage-dusk.jpg";

// `alt` is read by screen readers only; no caption is shown on the page.
const SLIDES = [
  { id: "slide-school-frontage-dusk", alt: "பாடசாலை முகப்பு", image: schoolFrontageDusk },
  { id: "slide-founder-statue", alt: "நிறுவுநரின் திருவுருவச் சிலை", image: founderStatue, objectPosition: "center top" },
  { id: "slide-entrance-gate", alt: "பாடசாலை நுழைவாயில்", image: entranceGate },
  { id: "slide-technological-faculty", alt: "தொழில்நுட்பப் பீடக் கட்டடம்", image: technologicalFaculty },
  { id: "slide-school-roadside", alt: "பாடசாலை முகப்பு – வீதிப் பக்கத் தோற்றம்", image: schoolRoadside },
  { id: "slide-faculty-block-row", alt: "தொழில்நுட்பப் பீடமும் அருகிலுள்ள கட்டடங்களும்", image: facultyBlockRow },
];

const AUTOPLAY_MS = 4500;

// Steps from the current slide to slide `i`, going the shorter way round: 0 is current, -1 previous, 1 next.
function offsetFrom(index, i) {
  const ahead = (i - index + SLIDES.length) % SLIDES.length;
  return ahead > SLIDES.length / 2 ? ahead - SLIDES.length : ahead;
}

export default function ImageSlider() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const move = (step) => setIndex((current) => (current + step + SLIDES.length) % SLIDES.length);

  // Restarts on every change, so a photo picked with the arrows also stays for the full time.
  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setTimeout(() => setIndex((index + 1) % SLIDES.length), AUTOPLAY_MS);
    return () => clearTimeout(id);
  }, [index, paused]);

  return (
    <section
      className="campus"
      aria-label="பாடசாலைப் புகைப்படங்களின் படவரிசை"
      onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={(e) => e.target.matches(":focus-visible") && setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {SLIDES.map((slide, i) => {
        const offset = offsetFrom(index, i);
        // Only the current photo and its two neighbours are loaded.
        if (Math.abs(offset) > 1) return null;
        return (
          <img
            key={slide.id}
            src={slide.image}
            alt={slide.alt}
            aria-hidden={offset !== 0}
            style={{ objectPosition: slide.objectPosition, transform: `translateX(${offset * 100}%)` }}
          />
        );
      })}
      <div className="campus-controls">
        <button type="button" aria-label="முந்தைய புகைப்படம்" onClick={() => move(-1)}>
          <Icon icon={ArrowLeft01Icon} />
        </button>
        <button type="button" aria-label="அடுத்த புகைப்படம்" onClick={() => move(1)}>
          <Icon icon={ArrowRight01Icon} />
        </button>
      </div>
    </section>
  );
}
