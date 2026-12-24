import { ArrowUpRight, Plus } from "lucide-react";
import gym from "@/config/gym.config";
import { rupees } from "../utils/membership";
import { termText } from "@/utils/plans";

export default function Pricing({ query, onChoose }) {
  return (
    <section id="membership" className="life-band">
      <div className="life-section life-wrap">
        <p className="life-kicker">Membership</p>
        <h2>Choose <em>your plan.</em></h2>
        {query.isLoading ? <p>Loading memberships…</p> : query.isError ?
          <p role="alert">Plans are unavailable. <button className="underline" onClick={() => query.refetch()}>Retry</button></p> :
          query.data.length === 0 ? <a className="life-link" href="#contact">Ask the team about available memberships <ArrowUpRight/></a> :
          <div className="life-prices">
            {query.data.map(plan => (
              <button key={plan._id} onClick={() => onChoose(plan._id)}>
                <span>{plan.name} <ArrowUpRight size={20} /></span>
                <strong>{rupees(plan.price)}</strong>
                <small>{termText(plan)}</small>
                {plan.description && <small className="mt-3">{plan.description}</small>}
              </button>
            ))}
          </div>}
        <details id="extras" className="life-details">
          <summary>Coaching, nutrition & lockers <Plus /></summary>
          <div className="life-extras">
            {gym.extras.map(([title, rates]) => <div key={title}>
              <h3>{title}</h3>
              {rates.map(([label, amount]) => <p key={label}>{label}<strong>{rupees(amount)}</strong></p>)}
            </div>)}
          </div>
          <button className="life-link" onClick={() => onChoose("pt")}>Ask about coaching <ArrowUpRight /></button>
        </details>
      </div>
    </section>
  );
}
