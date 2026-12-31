import WhatsAppIcon from "./WhatsAppIcon";
import { useState } from "react";
import { ArrowUpRight, Mail, MapPin, Phone, Clock } from "lucide-react";
import gym from "@/config/gym.config";
import { termText } from "@/utils/plans";
import { enquiryUrl, phone, whatsapp } from "../utils/membership";

const { contact, hero } = gym;
const goals = ["Build muscle", "Lose fat", "Get stronger", "Improve stamina", "Start from scratch", "Injury recovery"];

function EnquiryForm({ selection, setSelection, plans }) {
  const categories = [...plans.map(plan => ({ id: plan._id, name: plan.name + " · " + termText(plan) })), { id: "pt", name: "Personal training" }];
  const [error, setError] = useState("");
  function handleSubmit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (!data.get("name").trim() || !/^(?:91)?\d{10}$/.test(data.get("phone").replace(/\D/g, ""))) {
      setError("Enter your name and a 10-digit phone number.");
      return;
    }
    setError("");
    window.open(enquiryUrl(data, categories), "_blank", "noopener,noreferrer");
  }
  return (
    <form id="enquiry-form" className="life-form" onSubmit={handleSubmit}>
      <h3>Plan your visit</h3>
      <p>Choose a plan or ask for a demo. You’ll review the message in WhatsApp before sending.</p>
      <div className="life-fields">
        <label>Your name<input required name="name" autoComplete="name" maxLength={80} /></label>
        <label>Phone number<input required name="phone" type="tel" autoComplete="tel" maxLength={20} /></label>
        <label>Membership type
          <select name="cat" value={selection} onChange={e => setSelection(e.target.value)}>
            <option value="">Not sure yet</option>
            {categories.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>

      </div>
      <label>Your main goal<select name="goal"><option value="">Not sure yet</option>{goals.map(goal => <option key={goal}>{goal}</option>)}</select></label>
      <label>Anything else? (optional)<textarea name="message" maxLength={600} rows={2} /></label>
      {error && <p className="life-error" role="alert">{error}</p>}
      <button className="life-btn" type="submit">Continue to WhatsApp <ArrowUpRight /></button>
    </form>
  );
}

export default function Location(props) {
  return (
    <section id="contact" className="life-wrap life-section">
      <div className="life-split">
        <div>
          <p className="life-kicker">Contact</p>
          <h2>Visit us in <br /><em>{gym.locality.split(",")[0]}.</em></h2>
          <p className="life-copy">Try a free 15-minute demo or spend an hour training for ₹200. Ask if the team can credit the hour towards your membership.</p>
          <div className="life-info">
            <a href={contact.directionsUrl} target="_blank" rel="noreferrer"><MapPin /><span>{contact.address}<br />{contact.landmark}</span></a>
            <p><Clock />{contact.hours}</p>
            <a href={"tel:+" + phone}><Phone />{contact.phone}</a>
            {contact.email && <a href={"mailto:" + contact.email}><Mail />{contact.email}</a>}
            <a href={whatsapp} target="_blank" rel="noreferrer"><WhatsAppIcon />Chat on WhatsApp</a>
          </div>
          <a className="life-link" href={contact.directionsUrl} target="_blank" rel="noreferrer">Get directions <ArrowUpRight /></a>
          <p className="life-note">Leave outdoor shoes at the entrance. Let your trainer know about injuries or medical conditions before you start.</p>
        </div>
        <EnquiryForm {...props} />
      </div>
      <div className="life-visit">
        <iframe loading="lazy" title={"Map to " + gym.name} src={contact.mapUrl} referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
        <video controls playsInline muted preload="none" src={hero.visitFilm} poster={hero.visitPoster} aria-label="A training session on the gym floor" />
      </div>
    </section>
  );
}
