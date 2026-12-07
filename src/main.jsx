import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { CartProvider } from './context/CartContext';
import { FlowProvider } from './context/FlowContext';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <CartProvider>
      <FlowProvider>
        <App />
      </FlowProvider>
    </CartProvider>
  </React.StrictMode>
);
