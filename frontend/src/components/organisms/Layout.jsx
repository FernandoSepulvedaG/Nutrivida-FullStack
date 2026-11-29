import React from 'react';
import Navbar from './Navbar';
import Footer from './Footer';

// Organismo: estructura común de las páginas (Navbar + contenido + Footer)
export default function Layout({ children }) {
  return (
    <div>
      <Navbar />
      {children}
      <Footer />
    </div>
  );
}
