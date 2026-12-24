import { Link } from "react-router-dom";
import gym from "@/config/gym.config";
import "@/styles/public-theme.css";

export default function SiteBrand({ landing = false }) {
  const props = { className: "life-brand", "aria-label": `${gym.name} home` };
  const content = <>
    <img src={gym.logoUrl} width="58" height="58" alt="" />
    <span>{gym.name}</span>
  </>;

  return landing ? <a href="#home" {...props}>{content}</a> : <Link to="/" {...props}>{content}</Link>;
}
