import React, { useState, useEffect } from 'react';
import { Search, Calendar, Clock, RotateCcw, AlertCircle, Car, Bike, Truck, ArrowLeft, ArrowUpRight } from 'lucide-react';
import { apiFetch } from '../utils/api';

export default function SearchView({ onBack }) {
  const [activeTab, setActiveTab] = useState('active'); // 'active' or 'history'
  const [searchQuery, setSearchQuery] = useState('');
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchTickets = async () => {
    setLoading(true);
    setError(null);
    try {
      let url = '/api/tickets/active';
      if (activeTab === 'history') {
        url = '/api/tickets/history';
      }
      
      // If there is a search query, route to the search endpoint
      if (searchQuery.trim()) {
        url = `/api/tickets/search?query=${encodeURIComponent(searchQuery.trim())}`;
      }

      const response = await apiFetch(url);
      if (!response.ok) {
        throw new Error('Failed to retrieve ticket records');
      }
      const data = await response.json();
      setTickets(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Trigger search when tab or search query changes
  useEffect(() => {
    fetchTickets();
  }, [activeTab, searchQuery]);

  const getVehicleIcon = (type) => {
    switch (type) {
      case 'BIKE':
        return <Bike className="w-4 h-4 text-indigo-400" />;
      case 'TRUCK':
        return <Truck className="w-4 h-4 text-rose-400" />;
      case 'CAR':
      default:
        return <Car className="w-4 h-4 text-emerald-400" />;
    }
  };

  return (
    <div className="glass-panel rounded-2xl p-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-slate-400 hover:text-white mb-2 text-xs font-medium transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Dashboard
          </button>
          <h2 className="text-xl font-bold text-white">Search & Transactions</h2>
          <p className="text-xs text-slate-400">Search parked vehicles and view past logs</p>
        </div>

        {/* Tab switcher */}
        <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800/80">
          <button
            onClick={() => { setActiveTab('active'); setSearchQuery(''); }}
            className={`px-4 py-1.5 rounded-lg font-medium text-xs transition-all duration-200 cursor-pointer ${
              activeTab === 'active'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Currently Parked
          </button>
          <button
            onClick={() => { setActiveTab('history'); setSearchQuery(''); }}
            className={`px-4 py-1.5 rounded-lg font-medium text-xs transition-all duration-200 cursor-pointer ${
              activeTab === 'history'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Parking History
          </button>
        </div>
      </div>

      {/* Live Search bar */}
      <div className="relative mb-6">
        <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-500">
          <Search className="w-5 h-5" />
        </span>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by vehicle number or ticket number..."
          className="w-full pl-10 pr-4 py-2.5 glass-input text-sm"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-500 hover:text-white text-xs cursor-pointer"
          >
            Clear
          </button>
        )}
      </div>

      {/* Error display */}
      {error && (
        <div className="mb-6 p-4 rounded-lg bg-rose-950/20 border border-rose-500/30 text-rose-300 text-sm flex items-center gap-2">
          <AlertCircle className="w-5 h-5" />
          <span>{error}</span>
        </div>
      )}

      {/* Table Container */}
      <div className="overflow-x-auto rounded-xl border border-slate-800/60 bg-slate-950/40">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-800/80 bg-slate-900/40 text-slate-400 uppercase font-semibold">
              <th className="py-3 px-4">Ticket Number</th>
              <th className="py-3 px-4">Vehicle Plate</th>
              <th className="py-3 px-4">Type</th>
              <th className="py-3 px-4">Location</th>
              <th className="py-3 px-4">Entry Time</th>
              <th className="py-3 px-4">Exit Time</th>
              <th className="py-3 px-4">Duration</th>
              <th className="py-3 px-4 text-right">Fee</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/40 text-slate-300">
            {loading ? (
              <tr>
                <td colSpan="8" className="text-center py-12 text-slate-500">
                  Loading records...
                </td>
              </tr>
            ) : tickets.length === 0 ? (
              <tr>
                <td colSpan="8" className="text-center py-12 text-slate-500">
                  No records found matching query or filters.
                </td>
              </tr>
            ) : (
              tickets.map(ticket => (
                <tr key={ticket.ticketNumber} className="hover:bg-slate-900/20 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-slate-100">{ticket.ticketNumber}</td>
                  <td className="py-3 px-4 font-bold uppercase tracking-wider text-indigo-300">{ticket.vehicleNumber}</td>
                  <td className="py-3 px-4">
                    <span className="flex items-center gap-1.5 capitalize">
                      {getVehicleIcon(ticket.vehicleType)}
                      {ticket.vehicleType.toLowerCase()}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-semibold text-slate-200">
                      Fl {ticket.floorNumber} - Sp {ticket.spotNumber}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-400">
                    {new Date(ticket.entryTime).toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-slate-400">
                    {ticket.exitTime ? new Date(ticket.exitTime).toLocaleString() : (
                      <span className="px-2 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-semibold text-[10px]">
                        Active
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-400">
                    {ticket.formattedDuration}
                  </td>
                  <td className="py-3 px-4 text-right font-bold text-slate-100">
                    {ticket.fee != null ? `₹${ticket.fee.toFixed(2)}` : (
                      <span className="text-slate-500">—</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex justify-between items-center mt-4 text-[10px] text-slate-500">
        <span>Showing {tickets.length} record(s)</span>
        <button
          onClick={fetchTickets}
          className="flex items-center gap-1 hover:text-white cursor-pointer transition-colors"
        >
          <RotateCcw className="w-3 h-3" />
          Refresh list
        </button>
      </div>
    </div>
  );
}
