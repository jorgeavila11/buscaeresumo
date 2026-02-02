// src/components/StatCard.jsx
import React from 'react';

const StatCard = ({ title, icon, data, isNumeric = false, columns = [], selectedColumn, onColumnChange }) => {
  return (
    <div className="stat-card">
      <div className="stat-card-header">
        <div className="stat-card-title">
          {icon} {title}
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button style={{ background: 'transparent', border: 'none', color: '#666' }}>✏️</button>
          <button style={{ background: 'transparent', border: 'none', color: '#666' }}>📋</button>
        </div>
      </div>

      {/* Dropdown para escolher a coluna */}
      {columns.length > 0 && (
        <select
          value={selectedColumn}
          onChange={(e) => onColumnChange(e.target.value)}
          style={{
            width: '100%',
            padding: '8px',
            marginBottom: '10px',
            border: '1px solid #ddd',
            borderRadius: '6px'
          }}
        >
          {columns.map(col => (
            <option key={col.id} value={col.id}>
              {col.title}
            </option>
          ))}
        </select>
      )}

      <div className="stat-card-content">
        {isNumeric ? (
          <>
            <div className="summary-box">
              <h3>TOTAL (SOMA)</h3>
              <div className="value">{data.reduce((sum, item) => sum + item.value, 0)}</div>
              <div className="subtitle">em {data.length} itens</div>
            </div>
            <div className="stat-item">
              <span>Média</span>
              <span>{(data.reduce((sum, item) => sum + item.value, 0) / data.length).toFixed(2)}</span>
            </div>
            <div className="stat-item">
              <span>Mínimo</span>
              <span>{Math.min(...data.map(item => item.value))}</span>
            </div>
            <div className="stat-item">
              <span>Máximo</span>
              <span>{Math.max(...data.map(item => item.value))}</span>
            </div>
          </>
        ) : (
          data.map((item, idx) => (
            <div key={idx} className="stat-item">
              <span>{item.label}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                {item.color && <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: item.color }}></span>}
                {item.label}
                <span style={{ background: '#2b6cb0', color: 'white', borderRadius: '12px', padding: '2px 6px', fontSize: '12px' }}>
                  {item.count}
                </span>
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default StatCard;