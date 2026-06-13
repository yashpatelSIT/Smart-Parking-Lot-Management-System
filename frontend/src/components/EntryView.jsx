import React, { useState } from 'react';
import { ShieldCheck, Printer, CheckCircle2, Car, Bike, Truck, ArrowLeft } from 'lucide-react';
import { apiFetch } from '../utils/api';

export default function EntryView({ onEntrySuccess, onBack }) {
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [vehicleType, setVehicleType] = useState('CAR');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [ticket, setTicket] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!vehicleNumber.trim()) return;

    setLoading(true);
    setError(null);
    setTicket(null);

    try {
      const response = await apiFetch('/api/tickets/entry', {
        method: 'POST',
        body: JSON.stringify({
          vehicleNumber: vehicleNumber.trim().toUpperCase(),
          vehicleType
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to check-in vehicle');
      }

      setTicket(data);
      if (onEntrySuccess) {
        onEntrySuccess(); // Refresh dashboard data in background
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setVehicleNumber('');
    setTicket(null);
    setError(null);
  };

  return (
    <div className="max-w-md mx-auto animate-fade-in">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-slate-400 hover:text-white mb-6 text-sm font-medium transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Dashboard
      </button>

      {!ticket ? (
        /* Check-in Form */
        <div className="glass-panel rounded-2xl p-6">
          <div className="text-center mb-6">
            <h2 className="text-xl font-bold text-white mb-1">Vehicle Check-In</h2>
            <p className="text-sm text-slate-400">Register vehicle entry and allocate a spot</p>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-lg bg-rose-950/20 border border-rose-500/30 text-rose-300 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Vehicle Plate Number
              </label>
              <input
                type="text"
                value={vehicleNumber}
                onChange={(e) => setVehicleNumber(e.target.value)}
                placeholder="e.g. KA-01-AB-1234"
                className="w-full glass-input text-center text-lg font-bold uppercase tracking-wider"
                required
                disabled={loading}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-3">
                Vehicle Category
              </label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: 'CAR', label: 'Car', icon: Car },
                  { id: 'BIKE', label: 'Bike', icon: Bike },
                  { id: 'TRUCK', label: 'Truck', icon: Truck }
                ].map(item => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setVehicleType(item.id)}
                      className={`flex flex-col items-center justify-center p-4 rounded-xl border text-sm font-medium transition-all duration-200 cursor-pointer ${
                        vehicleType === item.id
                          ? 'bg-indigo-600/20 border-indigo-500 text-white'
                          : 'bg-slate-900/20 border-slate-800/80 text-slate-400 hover:text-white'
                      }`}
                      disabled={loading}
                    >
                      <Icon className="w-6 h-6 mb-2" />
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              className="w-full glass-btn-primary py-3 text-base font-semibold"
              disabled={loading}
            >
              {loading ? 'Allocating Spot...' : 'Check-In & Generate Ticket'}
            </button>
          </form>
        </div>
      ) : (
        /* Printed Ticket Mockup */
        <div className="glass-panel rounded-2xl p-6 text-center border-t-4 border-indigo-500 relative overflow-hidden">
          <div className="absolute top-0 right-0 left-0 h-1 bg-indigo-500" />
          
          <div className="flex justify-center mb-4 text-emerald-400">
            <CheckCircle2 className="w-12 h-12" />
          </div>

          <h3 className="text-lg font-bold text-white mb-1">Check-In Successful!</h3>
          <p className="text-xs text-slate-400 mb-6">Spot allocated and registered successfully</p>

          {/* Ticket Receipt Visual */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 text-left font-mono text-sm text-slate-300 space-y-4 mb-6 shadow-inner relative">
            {/* Jagged border mockup */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 to-transparent" />

            <div className="border-b border-dashed border-slate-800 pb-3 text-center">
              <h4 className="font-extrabold text-white text-base tracking-wider">SMART PARKING SYSTEM</h4>
              <p className="text-[10px] text-slate-500 mt-1">24/7 AUTOMATED PARKING LOT</p>
            </div>

            <div className="grid grid-cols-2 gap-y-2 text-xs">
              <span className="text-slate-500">TICKET NUMBER:</span>
              <span className="text-right font-bold text-white">{ticket.ticketNumber}</span>
              
              <span className="text-slate-500">VEHICLE PLATE:</span>
              <span className="text-right text-indigo-300 font-bold uppercase">{ticket.vehicleNumber}</span>
              
              <span className="text-slate-500">VEHICLE TYPE:</span>
              <span className="text-right uppercase">{ticket.vehicleType}</span>

              <span className="text-slate-500">ALLOCATED LEVEL:</span>
              <span className="text-right text-white font-bold">FLOOR {ticket.floorNumber}</span>

              <span className="text-slate-500">ALLOCATED SLOT:</span>
              <span className="text-right text-emerald-400 font-bold">SPOT {ticket.spotNumber}</span>

              <span className="text-slate-500">ENTRY TIME:</span>
              <span className="text-right text-slate-400 text-[10px]">
                {new Date(ticket.entryTime).toLocaleString()}
              </span>
            </div>

            <div className="border-t border-dashed border-slate-800 pt-4 text-center">
              {/* Fake barcode */}
              <div className="w-full bg-white h-12 flex justify-between px-2 py-1 select-none opacity-90 rounded">
                {[...Array(24)].map((_, i) => (
                  <div
                    key={i}
                    className="bg-black h-full"
                    style={{ width: `${(i % 3 === 0 ? 3 : i % 2 === 0 ? 1 : 2) * 2}px` }}
                  />
                ))}
              </div>
              <p className="text-[10px] text-slate-500 mt-2 tracking-widest">{ticket.ticketNumber}</p>
            </div>
          </div>

          <div className="flex gap-4">
            <button
              onClick={() => window.print()}
              className="flex-1 glass-btn-secondary"
            >
              <Printer className="w-4 h-4" />
              Print Ticket
            </button>
            <button
              onClick={resetForm}
              className="flex-1 glass-btn-primary"
            >
              Check-In Another
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
