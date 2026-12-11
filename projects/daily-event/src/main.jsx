import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import Footer from './components/Footer.jsx';
import { initAnalytics } from './lib/analytics.js';
import { initPwa } from './lib/pwa.js';
import { initShareBand } from './lib/siteShare.js';
import { applyVisit } from './lib/visit.js';
import { loadData } from './lib/storage.js';
import './styles/reset.css';
import './styles/common.css';
import './styles/style.css';

initAnalytics();
initPwa();
initShareBand();
applyVisit(loadData());

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);

/* 푸터는 소개 · 질문(정적 HTML) 아래에 따로 그림 */
createRoot(document.getElementById('footer-root')).render(
  <StrictMode>
    <Footer />
  </StrictMode>
);
