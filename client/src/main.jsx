import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, NavLink, Route, Routes } from 'react-router-dom';
import { LedgerPage } from './LedgerPage.jsx';
import { ComparisonPage } from './ComparisonPage.jsx';
import './styles.css';

function SpendNavigation() {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link className="brand" to="/">
          <span className="brand-mark" aria-hidden="true">€</span>
          Student Spend
        </Link>
        <nav aria-label="Main navigation">
          <NavLink to="/" end>Expenses</NavLink>
          <NavLink to="/compare">Compare months</NavLink>
        </nav>
      </div>
    </header>
  );
}

function StudentSpend() {
  return (
    <>
      <SpendNavigation />
      <main className="shell">
        <Routes>
          <Route path="/" element={<LedgerPage />} />
          <Route path="/compare" element={<ComparisonPage />} />
          <Route path="*" element={<section><h1>Page not found</h1><Link to="/">Back to expenses</Link></section>} />
        </Routes>
      </main>
    </>
  );
}

createRoot(document.getElementById('root')).render(<BrowserRouter><StudentSpend /></BrowserRouter>);
