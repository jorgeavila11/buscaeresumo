// src/components/Header.jsx
import React from 'react';
import { FaSearch } from 'react-icons/fa';

const Header = () => {
  return (
    <div style={{ marginBottom: '20px' }}>
      <h1 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <FaSearch color="#2b6cb0" size={24} />
        Busca e Resumo de Dados
      </h1>
      <p style={{ color: '#666', fontSize: '14px' }}>
        Pesquise em qualquer coluna e veja totais automaticamente
      </p>
    </div>
  );
};

export default Header;
