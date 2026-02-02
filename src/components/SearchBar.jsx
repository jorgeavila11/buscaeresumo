// src/components/SearchBar.jsx
import React, { useState } from 'react';
import { Button } from "monday-ui-react-core";
import { Search } from "monday-ui-react-core/icons"

const SearchBar = ({ onSearch, columns, selectedColumn, setSelectedColumn, searchTerm, setSearchTerm }) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleSearch = () => {
    onSearch();
  };

  const handleClear = () => {
    setSearchTerm('');
    setSelectedColumn('all');
    onSearch();
  };

  const handleSelect = (id) => {
    setSelectedColumn(id);
    setIsOpen(false);
  };

  const selected = columns.find(c => c.id === selectedColumn) || { title: 'Selecione...' };

  return (
    <div className="search-bar" style={{ position: 'relative' }}>
      <div
        onClick={() => setIsOpen(!isOpen)}
        style={{
          width: '150px',
          padding: '10px',
          border: '1px solid #ddd',
          borderRadius: '6px',
          cursor: 'pointer',
          backgroundColor: '#fff',
          display: 'flex',
          justifyContent: 'space-between'
        }}
      >
        <span>{selected.title}</span>
        <span>▼</span>
      </div>

      {isOpen && (
        <div
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            width: '150px',
            border: '1px solid #ddd',
            borderRadius: '6px',
            backgroundColor: '#fff',
            zIndex: 10,
            maxHeight: '200px',
            overflowY: 'auto'
          }}
        >
          {columns.map(col => (
            <div
              key={col.id}
              onClick={() => handleSelect(col.id)}
              style={{
                padding: '10px',
                cursor: 'pointer',
                display: 'flex',
                justifyContent: 'space-between',
                backgroundColor: selectedColumn === col.id ? '#e3f2fd' : 'transparent'
              }}
            >
              <span>{col.title}</span>
              {selectedColumn === col.id && <span>✔️</span>}
            </div>
          ))}
        </div>
      )}

      <input
        type="text"
        placeholder="Digite o termo de busca..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        style={{ flex: 1, padding: '10px', border: '1px solid #ddd', borderRadius: '6px' }}
      />

      {/* <button onClick={handleSearch} style={{
        background: '#2b6cb0',
        color: 'white',
        border: 'none',
        padding: '10px 20px',
        borderRadius: '6px',
        cursor: 'pointer',
        fontWeight: 'bold'
      }}>
        🔍 Buscar
      </button> */}

      <Button
        leftIcon={Search}                                     
        onClick={handleSearch}     
      >
        Buscar        
      </Button>

      {searchTerm && (
        <button onClick={handleClear} style={{
          background: 'transparent',
          color: '#666',
          border: 'none',
          padding: '10px',
          cursor: 'pointer'
        }}>
          × Limpar
        </button>
      )}
    </div>
  );
};

export default SearchBar;