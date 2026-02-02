// src/App.jsx
import React, { useState, useEffect } from 'react';
import mondaySdk from 'monday-sdk-js';
import Header from './components/Header';
import SearchBar from './components/SearchBar';
import ResultsSummary from './components/ResultsSummary';
import StatCard from './components/StatCard';
import './styles/global.css';

const monday = mondaySdk();

const App = () => {
  const [columns, setColumns] = useState([]);
  const [selectedColumn, setSelectedColumn] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [boardId, setBoardId] = useState(null);
  const [loadingBoard, setLoadingBoard] = useState(true);

  // Colunas por tipo (para dropdowns nos cards)
  const [statusColumns, setStatusColumns] = useState([]);
  const [personColumns, setPersonColumns] = useState([]);
  const [numbersColumns, setNumbersColumns] = useState([]);

  // Coluna selecionada em cada card
  const [selectedStatusColumn, setSelectedStatusColumn] = useState(null);
  const [selectedPersonColumn, setSelectedPersonColumn] = useState(null);
  const [selectedNumbersColumn, setSelectedNumbersColumn] = useState(null);

  // 🔹 1. Inicialização: contexto + listeners
  useEffect(() => {
    const initialize = async () => {
      try {
        const context = await monday.get("context");
        const initialBoardId = context.data.boardIds?.[0];
        if (initialBoardId) setBoardId(initialBoardId);

        monday.listen("context", (res) => {
          const updatedBoardId = res.data.boardIds?.[0];
          if (updatedBoardId) setBoardId(updatedBoardId);
        });

        monday.listen("change_column", () => {
          if (boardId) fetchColumns();
        });

      } catch (err) {
        console.error("Erro ao inicializar:", err);
      } finally {
        setLoadingBoard(false);
      }
    };
    initialize();
  }, []);

  // 🔹 2. Função para carregar colunas (reutilizável)
  const fetchColumns = async () => {
    if (!boardId) return;

    try {
      const query = `
        query {
          boards(ids: [${boardId}]) {
            columns { id title type }
          }
        }
      `;
      const response = await monday.api(query);
      const cols = response.data.boards[0].columns;

      const statusCols = cols.filter(col => col.type === 'status');
      const personCols = cols.filter(col => col.type === 'people'); // ✅ 'people' (não 'person')
      const numbersCols = cols.filter(col => col.type === 'numbers');
      const nameCol = cols.find(col => col.type === 'name');

      setStatusColumns(statusCols);
      setPersonColumns(personCols);
      setNumbersColumns(numbersCols);

      if (statusCols.length > 0) setSelectedStatusColumn(statusCols[0].id);
      if (personCols.length > 0) setSelectedPersonColumn(personCols[0].id);
      if (numbersCols.length > 0) setSelectedNumbersColumn(numbersCols[0].id);

      const dropdown = [{ id: 'all', title: 'Todas as colunas' }];
      if (nameCol) dropdown.push(nameCol);
      setColumns(dropdown);
      setSelectedColumn(nameCol ? nameCol.id : 'all');

    } catch (err) {
      console.error("Erro ao buscar colunas:", err);
      setColumns([{ id: 'all', title: 'Todas as colunas' }]);
      setSelectedColumn('all');
    }
  };

  useEffect(() => {
    if (boardId) fetchColumns();
  }, [boardId]);

  // 🔹 3. Função para calcular estatísticas sob demanda
  const computeStats = (items, columnId, isNumeric = false) => {
    if (!columnId || !items?.length) return [];

    const counts = {};
    const values = [];

    items.forEach(item => {
      const cv = item.column_values.find(c => c.id === columnId);
      if (!cv || !cv.text) return;

      if (isNumeric) {
        const num = parseFloat(cv.text);
        if (!isNaN(num)) values.push({ value: num });
      } else {
        const label = cv.text;
        counts[label] = (counts[label] || 0) + 1;
      }
    });

    if (isNumeric) return values;

    return Object.entries(counts).map(([label, count]) => {
      let color = '#95a5a6';
      if (label.toLowerCase().includes('feito')) color = '#2ecc71';
      if (label.toLowerCase().includes('parado')) color = '#e74c3c';
      return { label, count, color };
    });
  };

  // 🔹 4. Busca de itens — com lógica correta para "Name"
  const fetchItems = async () => {
    if (!boardId) return;

    await fetchColumns(); // Garante colunas atualizadas

    if (!searchTerm.trim() && selectedColumn !== 'all') return;

    setIsSearching(true);
    try {
      const query = `
        query {
          boards(ids: [${boardId}]) {
            items_page {
              items {
                id
                name
                column_values {
                  id
                  text
                }
              }
            }
          }
        }
      `;
      const response = await monday.api(query);
      const items = response.data.boards[0].items_page.items || [];

      let filteredItems = [];

      if (selectedColumn === 'all') {
        // Busca em todas as colunas + item.name
        filteredItems = items.filter(item =>
          item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.column_values.some(cv => cv.text?.toLowerCase().includes(searchTerm.toLowerCase()))
        );
      } else if (selectedColumn === 'name') {
        // ✅ CORREÇÃO PRINCIPAL: busca em item.name quando coluna é "Name"
        filteredItems = items.filter(item =>
          item.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
      } else {
        // Busca em coluna específica
        filteredItems = items.filter(item => {
          const colValue = item.column_values.find(cv => cv.id === selectedColumn);
          return colValue?.text?.toLowerCase().includes(searchTerm.toLowerCase());
        });
      }

      setResults(filteredItems);

    } catch (err) {
      console.error("Erro ao buscar itens:", err);
      setResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  // 🟡 Loading inicial
  if (loadingBoard) {
    return <div style={{ padding: '40px', textAlign: 'center', backgroundColor: '#fff' }}>Carregando...</div>;
  }

  return (
    <div className="container">
      <Header />
      <SearchBar
        onSearch={fetchItems}
        columns={columns}
        selectedColumn={selectedColumn}
        setSelectedColumn={setSelectedColumn}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
      />

      {!results.length && !isSearching && (
        <div style={{
          textAlign: 'center',
          padding: '40px 20px',
          marginTop: '30px',
          background: '#ffffff',
          borderRadius: '8px',
          border: '1px solid #e0e0e0'
        }}>
          <h3>Pronto para buscar</h3>
          <p style={{ color: '#666', fontSize: '14px', marginBottom: '10px' }}>
            Selecione uma coluna, digite um termo de busca e clique em "Buscar" para começar
          </p>
          <span style={{
            background: '#e6f7ed',
            color: '#27ae60',
            padding: '4px 8px',
            borderRadius: '12px',
            fontSize: '12px'
          }}>
            {columns.filter(c => c.id !== 'all').length} coluna
            {columns.filter(c => c.id !== 'all').length !== 1 ? 's' : ''} detectada
            {columns.filter(c => c.id !== 'all').length !== 1 ? 's' : ''}
          </span>
        </div>
      )}

      {results.length > 0 && (
        <>
          <div className="results-header">
            <h3>Resultados <span className="results-count">{results.length} itens</span></h3>
          </div>
          <ResultsSummary totalItems={results.length} boardTotal={results.length} />
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '20px',
            marginTop: '20px'
          }}>
            {statusColumns.length > 0 && (
              <StatCard
                title="Status"
                icon="✅"
                data={computeStats(results, selectedStatusColumn)}
                columns={statusColumns}
                selectedColumn={selectedStatusColumn}
                onColumnChange={setSelectedStatusColumn}
              />
            )}
            {personColumns.length > 0 && (
              <StatCard
                title="Pessoas"
                icon="👤"
                data={computeStats(results, selectedPersonColumn)}
                columns={personColumns}
                selectedColumn={selectedPersonColumn}
                onColumnChange={setSelectedPersonColumn}
              />
            )}
            {numbersColumns.length > 0 && (
              <StatCard
                title="Números"
                icon="#"
                data={computeStats(results, selectedNumbersColumn, true)}
                isNumeric={true}
                columns={numbersColumns}
                selectedColumn={selectedNumbersColumn}
                onColumnChange={setSelectedNumbersColumn}
              />
            )}
          </div>
        </>
      )}

      {isSearching && (
        <div style={{ textAlign: 'center', padding: '40px', backgroundColor: '#fff' }}>
          🔍 Buscando...
        </div>
      )}
    </div>
  );
};

export default App;