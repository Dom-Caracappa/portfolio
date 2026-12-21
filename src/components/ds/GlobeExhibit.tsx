// GlobeExhibit (Phase 3 step P3-6; spec §9.3, WCAG 2.2.2).
// Wraps the preserved Wireframe Globe as an opt-in interactive exhibit:
// an on-screen pause/play control; paused at the start when the visitor
// prefers reduced motion; otherwise it stops by itself after 5 seconds
// unless the visitor starts it.
import { useEffect, useRef, useState } from "react";
import Globe from "../Globe";
import "./islands.css";

const AUTO_STOP_MS = 5000;

export default function GlobeExhibit() {
  const [playing, setPlaying] = useState(false);
  const [note, setNote] = useState("Paused.");
  const userStarted = useRef(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setNote("Paused because your system asks for reduced motion.");
      return;
    }
    setPlaying(true);
    setNote("Plays for five seconds.");
    const timer = window.setTimeout(() => {
      if (!userStarted.current) {
        setPlaying(false);
        setNote("Stopped after five seconds.");
      }
    }, AUTO_STOP_MS);
    return () => window.clearTimeout(timer);
  }, []);

  function toggle() {
    if (playing) {
      setPlaying(false);
      setNote("Paused.");
    } else {
      userStarted.current = true;
      setPlaying(true);
      setNote("Playing.");
    }
  }

  return (
    <div className="ds-exhibit">
      <div className="ds-exhibit-stage" role="img" aria-label="A wireframe globe made of black lines, rotating slowly when playing.">
        <Globe paused={!playing} lineColor="#17131B" />
      </div>
      <button type="button" className="ds-exhibit-control" onClick={toggle} aria-pressed={playing}>
        {playing ? "Pause globe" : "Play globe"}
      </button>
      <p className="ds-exhibit-status" aria-live="polite">{note}</p>
    </div>
  );
}
