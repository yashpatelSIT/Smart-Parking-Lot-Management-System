import React, { useState, useEffect } from 'react';
import { Landmark, ArrowRightLeft, ShieldAlert, Sparkles, RefreshCw, Layers, PlusCircle, Search, Settings } from 'lucide-react';
import DashboardView from './components/DashboardView';
import EntryView from './components/EntryView';
import ExitView from './components/ExitView';
import SearchView from './components/SearchView';
import AdminView from './components/AdminView';
import { apiFetch } from './utils/api';

export default function App() {
  const [currentView, setCurrentView] = useState('dashboard'); // 'dashboard', 'entry', 'exit', 'search', 'admin'
  const [summary, setSummary] = useState(null);
  const [activeTickets, setActiveTickets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Load all dashboard summary data
  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      // Fetch summary statistics
      const summaryResponse = await apiFetch('/api/dashboard/summary');
      if (!summaryResponse.ok) throw new Error('API server unreachable');
      const summaryData = await summaryResponse.json();
      setSummary(summaryData);

      // Fetch currently parked tickets (needed by visual map layout)
      const ticketsResponse = await apiFetch('/api/tickets/active');
      if (!ticketsResponse.ok) throw new Error('Failed to retrieve active vehicle records');
      const ticketsData = await ticketsResponse.json();
      setActiveTickets(ticketsData);
    } catch (err) {
      setError('Could not connect to the parking API server. Ensure backend is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleBackToDashboard = () => {
    setCurrentView('dashboard');
    loadData();
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-between text-slate-100 font-sans antialiased">
      {/* Header / Navbar */}
      <header className="glass-panel border-b border-slate-900 px-6 py-4 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div 
            onClick={handleBackToDashboard}
            className="flex items-center gap-2.5 cursor-pointer hover:opacity-90 transition-opacity"
          >
            <span className="p-2 rounded-xl bg-indigo-600/10 border border-indigo-500/20 text-indigo-400">
              <Landmark className="w-6 h-6" />
            </span>
            <div>
              <h1 className="text-lg font-bold text-white leading-none m-0 p-0 flex items-center gap-1.5">
                ValetSmart
                <span className="flex items-center gap-0.5 text-[10px] font-medium bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-500/20">
                  <Sparkles className="w-2.5 h-2.5" />
                  PRO
                </span>
              </h1>
              <p className="text-[10px] text-slate-500 m-0 p-0 font-medium">Smart Lot Control System</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex items-center gap-1 sm:gap-2">
            {[
              { id: 'dashboard', label: 'Overview', icon: Layers },
              { id: 'entry', label: 'Check-In', icon: PlusCircle },
              { id: 'exit', label: 'Check-Out', icon: ArrowRightLeft },
              { id: 'search', label: 'Search Logs', icon: Search },
              { id: 'admin', label: 'Admin', icon: Settings }
            ].map(item => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => { setCurrentView(item.id); loadData(); }}
                  className={`px-3 py-2 rounded-lg font-semibold text-xs transition-all duration-200 cursor-pointer flex items-center gap-1.5 ${
                    currentView === item.id
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-white hover:bg-slate-900/40'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-8">
        
        {/* Error banner */}
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-950/20 border border-rose-500/30 text-rose-300 text-sm flex items-center justify-between gap-4 animate-fade-in">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              onClick={loadData}
              className="flex items-center gap-1 text-xs font-semibold text-indigo-400 hover:text-indigo-300 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Retry Connection
            </button>
          </div>
        )}

        {/* Dynamic View Injection */}
        {currentView === 'dashboard' && (
          <DashboardView 
            summary={summary} 
            activeTickets={activeTickets} 
            onNavigate={(view) => setCurrentView(view)} 
          />
        )}
        
        {currentView === 'entry' && (
          <EntryView 
            onEntrySuccess={loadData} 
            onBack={handleBackToDashboard} 
          />
        )}

        {currentView === 'exit' && (
          <ExitView 
            onExitSuccess={loadData} 
            onBack={handleBackToDashboard} 
          />
        )}

        {currentView === 'search' && (
          <SearchView 
            onBack={handleBackToDashboard} 
          />
        )}

        {currentView === 'admin' && (
          <AdminView 
            onConfigChange={loadData}
            onBack={handleBackToDashboard} 
          />
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900/80 bg-slate-950 px-6 py-6 text-center text-xs text-slate-500">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <p>&copy; {new Date().getFullYear()} ValetSmart Inc. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              API Connected
            </span>
            <span className="text-slate-600">|</span>
            <span>Local DB Mode: In-Memory H2</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
