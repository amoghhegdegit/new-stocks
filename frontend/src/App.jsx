import React from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import StockPage from './pages/StockPage';
import { LayoutDashboard } from 'lucide-react';

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-background text-foreground font-sans antialiased">
        <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="container flex h-14 items-center">
            <Link to="/" className="mr-6 flex items-center space-x-2">
              <LayoutDashboard className="h-6 w-6" />
              <span className="hidden font-bold sm:inline-block">Stock Intel AI</span>
            </Link>
          </div>
        </header>
        <main className="container py-6">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/stock/:ticker" element={<StockPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
