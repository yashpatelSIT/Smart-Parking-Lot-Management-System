import React, { useState } from 'react';
import { Landmark, ArrowLeft, Receipt, CheckCircle, Scale, ShieldAlert } from 'lucide-react';
import { apiFetch } from '../utils/api';

export default function ExitView({ onExitSuccess, onBack }) {
  const [ticketQuery, setTicketQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [receipt, setReceipt] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!ticketQuery.trim()) return;

    setLoading(true);
    setError(null);
    setReceipt(null);

    const isTicket = ticketQuery.trim().toUpperCase().startsWith('TKT-');
    const requestBody = isTicket 
      ? { ticketNumber: ticketQuery.trim().toUpperCase() } 
      : { vehicleNumber: ticketQuery.trim().toUpperCase() };

    try {
      const response = await apiFetch('/api/tickets/exit', {
        method: 'POST',
        body: JSON.stringify(requestBody)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to process exit. Check details.');
      }

      setReceipt(data);
      if (onExitSuccess) {
        onExitSuccess(); // Refresh dashboard data in background
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setTicketQuery('');
    setReceipt(null);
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

      {!receipt ? (
        /* Checkout Form */
        <div className="glass-panel rounded-2xl p-6">
          <div className="text-center mb-6">
            <h2 className="text-xl font-bold text-white mb-1">Vehicle Check-Out</h2>
            <p className="text-sm text-slate-400">Process exit and calculate parking fees</p>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-lg bg-rose-950/20 border border-rose-500/30 text-rose-300 text-sm flex items-start gap-2">
              <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Ticket ID or Vehicle Number
              </label>
              <input
                type="text"
                value={ticketQuery}
                onChange={(e) => setTicketQuery(e.target.value)}
                placeholder="e.g. TKT-12345 or KA-01-AB-1234"
                className="w-full glass-input text-center text-lg font-bold uppercase tracking-wider"
                required
                disabled={loading}
              />
              <p className="text-[10px] text-slate-500 mt-2 text-center">
                Search using the 8-character Ticket ID or the Vehicle plate number.
              </p>
            </div>

            <button
              type="submit"
              className="w-full glass-btn-primary py-3 text-base font-semibold"
              disabled={loading}
            >
              {loading ? 'Processing Checkout...' : 'Calculate Fee & Process Exit'}
            </button>
          </form>
        </div>
      ) : (
        /* Invoice Receipt View */
        <div className="glass-panel rounded-2xl p-6 text-center border-t-4 border-rose-500 relative overflow-hidden">
          <div className="absolute top-0 right-0 left-0 h-1 bg-rose-500" />
          
          <div className="flex justify-center mb-4 text-emerald-400">
            <CheckCircle className="w-12 h-12" />
          </div>

          <h3 className="text-lg font-bold text-white mb-1">Check-Out Complete!</h3>
          <p className="text-xs text-slate-400 mb-6">Fee calculated and parking spot released</p>

          {/* Receipt Details card */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 text-left font-mono text-sm text-slate-300 space-y-4 mb-6 shadow-inner relative">
            <div className="border-b border-dashed border-slate-800 pb-3 text-center">
              <h4 className="font-extrabold text-white text-base tracking-wider">PAYMENT RECEIPT</h4>
              <p className="text-[10px] text-slate-500 mt-1">THANK YOU FOR PARKING WITH US</p>
            </div>

            <div className="grid grid-cols-2 gap-y-2 text-xs">
              <span className="text-slate-500">TICKET NUMBER:</span>
              <span className="text-right font-bold text-white">{receipt.ticketNumber}</span>
              
              <span className="text-slate-500">VEHICLE PLATE:</span>
              <span className="text-right text-indigo-300 font-bold uppercase">{receipt.vehicleNumber}</span>
              
              <span className="text-slate-500">VEHICLE TYPE:</span>
              <span className="text-right uppercase">{receipt.vehicleType}</span>

              <span className="text-slate-500">FLOOR & SPOT:</span>
              <span className="text-right text-white font-bold">
                FL {receipt.floorNumber} - SP {receipt.spotNumber}
              </span>

              <span className="text-slate-500">ENTRY TIME:</span>
              <span className="text-right text-[10px]">
                {new Date(receipt.entryTime).toLocaleString()}
              </span>

              <span className="text-slate-500">EXIT TIME:</span>
              <span className="text-right text-[10px]">
                {new Date(receipt.exitTime).toLocaleString()}
              </span>

              <span className="text-slate-500">TOTAL DURATION:</span>
              <span className="text-right text-white font-bold">{receipt.formattedDuration}</span>
            </div>

            <div className="border-t border-dashed border-slate-800 pt-3 flex justify-between items-center">
              <span className="text-sm font-bold text-white uppercase">Total Amount Paid</span>
              <span className="text-2xl font-extrabold text-emerald-400">
                ₹{receipt.fee.toFixed(2)}
              </span>
            </div>

            <div className="border-t border-dashed border-slate-800 pt-3 text-center text-[10px] text-slate-500">
              Transaction logged. Spot status is now AVAILABLE.
            </div>
          </div>

          <div className="flex gap-4">
            <button
              onClick={() => window.print()}
              className="flex-1 glass-btn-secondary"
            >
              <Receipt className="w-4 h-4" />
              Print Invoice
            </button>
            <button
              onClick={resetForm}
              className="flex-1 glass-btn-primary"
            >
              Process Another Exit
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
