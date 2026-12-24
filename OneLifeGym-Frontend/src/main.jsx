import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@/styles/index.css'
import {App} from './App.jsx'
import ReactGA  from "react-ga4"
import gymConfig from "@/config/gym.config"

// Google Analytics (set googleAnalyticsId to "" in gym.config.js to turn it off)
if (gymConfig.googleAnalyticsId) {
  ReactGA.initialize(gymConfig.googleAnalyticsId);
  ReactGA.send({ hitType: "pageview", page: window.location.pathname });
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
