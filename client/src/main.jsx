import { createRoot } from 'react-dom/client';
import App from './app/App.jsx';
import './styles/foundation.css';
import './styles/app.css';
import './styles/motion.css';

// No StrictMode mount replay: one initial request per resource in dev and preview.
createRoot(document.getElementById('root')).render(<App />);
