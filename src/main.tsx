import React from 'react';
import ReactDOM from 'react-dom/client';
import { ZenProvider } from './context/ZenContext';
import { HyperzenInterface } from './components/HyperzenInterface';
import './styles/index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ZenProvider>
      <HyperzenInterface />
    </ZenProvider>
  </React.StrictMode>
);
