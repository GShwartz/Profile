import React from 'react';
import ReactDOM from 'react-dom/client';
import './styles/lobby.css';
import App from './App';
import { applyA11y } from './lobby/a11y';

applyA11y(); // the visitor's saved accessibility settings, before the scene is built

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
