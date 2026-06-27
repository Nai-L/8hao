import { Routes, Route, Navigate } from 'react-router-dom';
import List from './pages/List';
import Detail from './pages/Detail';
import Booking from './pages/Booking';

function App() {
  return (
    <div className="app">
      {/* 顶部导航 */}
      <header style={{
        background: '#fff',
        borderBottom: '1px solid var(--color-border-primary)',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        boxShadow: 'var(--shadow-light)',
      }}>
        <div className="container" style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: '64px',
        }}>
          <a href="/list" style={{
            fontSize: 'var(--font-size-xl)',
            fontWeight: 700,
            color: 'var(--color-primary)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}>
            <span style={{ fontSize: '28px' }}>🏠</span>
            乌东民宿
          </a>
          <nav style={{ display: 'flex', gap: 'var(--space-lg)', alignItems: 'center' }}>
            <a href="/list" style={{ color: 'var(--color-text-primary)', fontSize: 'var(--font-size-md)' }}>民宿列表</a>
          </nav>
        </div>
      </header>

      {/* 主内容 */}
      <main style={{ minHeight: 'calc(100vh - 64px)' }}>
        <Routes>
          <Route path="/list" element={<List />} />
          <Route path="/detail/:id" element={<Detail />} />
          <Route path="/booking/:roomTypeId" element={<Booking />} />
          <Route path="*" element={<Navigate to="/list" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
