"use client";
import { useEffect, useRef, useState } from "react";
import { InputField, SelectField } from "./Controls";

export function InvitationDemo() {
  const [occasion, setOccasion] = useState("Wedding");
  const [names, setNames] = useState("A celebration of us");
  const [date, setDate] = useState("2027-12-08");
  const [city, setCity] = useState("Chennai");
  const [animated, setAnimated] = useState(false);
  const [music, setMusic] = useState(false);
  const [qr, setQr] = useState("");
  const [rsvp, setRsvp] = useState("");
  const [rsvpName, setRsvpName] = useState("");
  const [days, setDays] = useState<number | null>(null);
  const [status, setStatus] = useState("");
  const audio = useRef<AudioContext | null>(null);
  useEffect(() => {
    const tick = () => { const target = Date.parse(`${date}T00:00:00+05:30`); setDays(Number.isNaN(target) ? null : Math.max(0, Math.ceil((target - Date.now()) / 86400000))); };
    tick(); const timer = window.setInterval(tick, 60000); return () => clearInterval(timer);
  }, [date]);
  useEffect(() => { let active = true; import("qrcode").then(module => module.toDataURL(`${window.location.origin}/services/digital-invitations#invite-demo`, { width: 160, margin: 1, color: { dark: "#592330", light: "#faf7f0" } })).then(value => { if (active) setQr(value); }).catch(() => setStatus("QR preview is temporarily unavailable.")); return () => { active = false; }; }, []);
  useEffect(() => () => { void audio.current?.close(); }, []);
  async function toggleMusic() {
    if (audio.current) { await audio.current.close(); audio.current = null; setMusic(false); return; }
    try {
      const context = new AudioContext(); audio.current = context;
      await context.resume();
      [261.63, 329.63, 392, 523.25, 392, 329.63].forEach((frequency, index) => {
        const oscillator = context.createOscillator(); const gain = context.createGain();
        oscillator.type = "sine"; oscillator.frequency.value = frequency;
        oscillator.connect(gain); gain.connect(context.destination);
        const start = context.currentTime + index * .5;
        gain.gain.setValueAtTime(0, start); gain.gain.linearRampToValueAtTime(.06, start + .05); gain.gain.exponentialRampToValueAtTime(.001, start + .45);
        oscillator.start(start); oscillator.stop(start + .5);
      });
      setMusic(true);
      window.setTimeout(() => { if (audio.current === context) { void context.close(); audio.current = null; setMusic(false); } }, 3200);
    } catch { setStatus("Audio preview is unavailable in this browser."); }
  }
  return <section id="invite-demo" className="invitation-demo"><div className="section-heading"><div><p className="eyebrow">Nyra Invites · Live concept preview</p><h2>The first chapter<br /><em>of your celebration.</em></h2></div><p>Explore an interactive website and an animated invitation direction. This demo does not publish an invitation or send RSVPs.</p></div><div className="invite-demo-layout"><div className="invite-controls">
    <SelectField label="Demo invitation type" value={occasion} onChange={setOccasion} options={["Wedding", "Engagement", "Birthday", "Save-the-date"].map(value => ({ id: value, label: value }))} />
    <InputField label="Demo title or names" value={names} onChange={setNames} />
    <InputField label="Demo invitation date" type="date" value={date} onChange={setDate} />
    <InputField label="Demo city" value={city} onChange={setCity} />
    <button type="button" className="button button-outline" aria-pressed={animated} onClick={() => setAnimated(!animated)}>{animated ? "Pause animation preview" : "Preview animated invitation"}</button>
    <button type="button" className="text-button" onClick={toggleMusic}>{music ? "Stop music preview" : "Play sample music"}</button><p className="plan-help">An original synthesised melody for this preview. Personal music and a rendered video are part of the agreed service scope.</p>
  </div><div className={`invite-preview ${animated ? "invite-animated" : ""}`}><span className="eyebrow">{occasion} · Concept invitation</span><div className="invite-ornament" aria-hidden="true">✳</div><h3>{names || "Your celebration"}</h3><p>You’re warmly invited to share a beautiful moment.</p><p>{date || "Date to be decided"} · {city || "Place to be decided"}</p><p className="invite-countdown">{days === null ? "A date to look forward to" : days === 0 ? "The date is here, or has passed" : `${days} days until the celebration`}</p><a className="text-link" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(city || "Chennai")}`} target="_blank" rel="noopener noreferrer">Explore the city on Google Maps</a>
    <form className="demo-rsvp" onSubmit={event => { event.preventDefault(); setStatus(`Demo response for ${rsvpName}: ${rsvp}. Stored for this preview only; nothing was sent.`); }}><label htmlFor="demo-rsvp-name">Try the RSVP preview</label><input id="demo-rsvp-name" value={rsvpName} onChange={event => setRsvpName(event.target.value)} placeholder="Your name" required maxLength={100} /><select aria-label="Demo RSVP response" value={rsvp} onChange={event => setRsvp(event.target.value)} required><option value="">Choose your response</option><option>Joyfully attending</option><option>Unable to attend</option></select><button type="submit" className="button button-wine">Preview RSVP response</button></form>
    {qr && <figure className="invite-qr">{/* Generated QR data is local; a native image avoids re-optimising a data URL. */}<img src={qr} alt="QR code opening this Nyra Invites demonstration page" width={110} height={110} /><figcaption>Scan to open this demo</figcaption></figure>}
  </div></div><p role="status" className="plan-feedback">{status}</p><p className="sample-note">Demonstration only. RSVP delivery, a guest list, licensed music, video rendering and a published invitation website are defined in a real project proposal.</p></section>;
}
