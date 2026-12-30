import React, { useEffect, useRef } from "react";
import { drawGlobe, placeUdeM } from "@/lib/globe";

const START_LON = -58;
const SWING = 34; // degrees either side of the start
const FIRST_FRAME = drawGlobe(START_LON);
const FIRST_PLACE = placeUdeM(START_LON);

/** A globe drawn in text characters that sways slowly around Montréal. */
const AsciiGlobe: React.FC<{ label: string }> = ({ label }) => {
  const box = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLPreElement>(null);
  const tag = useRef<HTMLDivElement>(null);

  // Frames are written straight to the DOM: re-rendering React for 6,000
  // characters nine times a second would be wasted work.
  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = true;
    let timer: number | undefined;
    let t = 0;

    const step = () => {
      t += 0.012;
      const lon = START_LON + SWING * Math.sin(t);
      if (text.current) text.current.textContent = drawGlobe(lon);
      if (tag.current) Object.assign(tag.current.style, placeUdeM(lon));
    };
    const sync = () => {
      window.clearInterval(timer);
      if (visible && !still.matches) timer = window.setInterval(step, 110);
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    if (box.current) observer.observe(box.current);
    still.addEventListener("change", sync);
    sync();

    return () => {
      window.clearInterval(timer);
      observer.disconnect();
      still.removeEventListener("change", sync);
    };
  }, []);

  return (
    <div ref={box} role="img" aria-label={label} className="relative">
      <pre ref={text} aria-hidden="true" className="globe">
        {FIRST_FRAME}
      </pre>
      <div
        ref={tag}
        className="absolute flex -translate-x-1.5 -translate-y-1/2 items-center gap-2"
        style={FIRST_PLACE}
      >
        <span className="h-3 w-3 bg-marker outline outline-2 outline-navy" />
        <span className="whitespace-nowrap bg-marker px-2 py-[3px] text-[15px] leading-5">
          UdeM, 45.5° N
        </span>
      </div>
    </div>
  );
};

export default AsciiGlobe;
