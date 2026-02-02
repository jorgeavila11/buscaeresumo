// src/components/ResultsSummary.jsx
import React from 'react';

const ResultsSummary = ({ totalItems, boardTotal }) => {
  return (
    <div style={{
      background: '#f1f3f5',
      padding: '15px',
      borderRadius: '8px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    }}>
      <div>
        <div style={{ fontSize: '12px', color: '#666' }}>Total de Itens</div>
        <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#2b6cb0' }}>{totalItems}</div>
        <div style={{ fontSize: '12px', color: '#666' }}># Total no board</div>
      </div>
      <div style={{ display: 'flex', gap: '10px' }}>
        <button style={{ background: 'transparent', border: 'none', color: '#666' }}>
          🔄 Atualizar
        </button>
        <button style={{ background: 'transparent', border: 'none', color: '#666' }}>
          📋
        </button>
      </div>
    </div>
  );
};

export default ResultsSummary;