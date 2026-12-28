import { useState } from "react";
import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import Icon from "./Icon";
import entranceGate from "../../assets/entrance-gate.jpg";
import technologicalFaculty from "../../assets/technological-faculty.jpg";
import facultyBlockRow from "../../assets/faculty-block-row.jpg";
import schoolRoadside from "../../assets/school-roadside.jpg";
import founderStatue from "../../assets/founder-statue.jpg";
import schoolFrontageDusk from "../../assets/school-frontage-dusk.jpg";

const SLIDES = [
  { id: "slide-school-frontage-dusk", caption: "பாடசாலை முகப்பு", image: schoolFrontageDusk },
  { id: "slide-founder-statue", caption: "நிறுவுநரின் திருவுருவச் சிலை", image: founderStatue, objectPosition: "center top" },
  { id: "slide-entrance-gate", caption: "பாடசாலை நுழைவாயில்", image: entranceGate },
  { id: "slide-technological-faculty", caption: "தொழில்நுட்பப் பீடக் கட்டடம்", image: technologicalFaculty },
  { id: "slide-school-roadside", caption: "பாடசாலை முகப்பு – வீதிப் பக்கத் தோற்றம்", image: schoolRoadside },
  { id: "slide-faculty-block-row", caption: "தொழில்நுட்பப் பீடமும் அருகிலுள்ள கட்டடங்களும்", image: facultyBlockRow },
];

export default function ImageSlider() {
  const [index, setIndex] = useState(0);
  const slide = SLIDES[index];
  const move = (offset) => setIndex((current) => (current + offset + SLIDES.length) % SLIDES.length);

  return (
    <figure className="campus">
      <img src={slide.image} alt={slide.caption} style={{ objectPosition: slide.objectPosition }} />
      <figcaption>
        <span aria-live="polite">{slide.caption}</span>
        <button type="button" aria-label="முந்தைய புகைப்படம்" onClick={() => move(-1)}>
          <Icon icon={ArrowLeft01Icon} />
        </button>
        <button type="button" aria-label="அடுத்த புகைப்படம்" onClick={() => move(1)}>
          <Icon icon={ArrowRight01Icon} />
        </button>
      </figcaption>
    </figure>
  );
}
