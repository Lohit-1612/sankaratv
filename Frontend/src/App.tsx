import React from 'react';
import { CartProvider } from './context/CartContext';
import { CatalogProvider } from './context/CatalogContext';
import { HomePage } from './pages/HomePage';

export const App: React.FC = () => {
  return (
    <CatalogProvider>
      <CartProvider>
        <HomePage />
      </CartProvider>
    </CatalogProvider>
  );
};

export default App;
