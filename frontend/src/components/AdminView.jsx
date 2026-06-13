import React, { useState, useEffect } from 'react';
import { Settings, Plus, Save, TrendingUp, RefreshCw, Landmark, AlertCircle, ShieldCheck, DollarSign, Layout, PieChart } from 'lucide-react';
import { apiFetch } from '../utils/api';

export default function AdminView({ onBack, onConfigChange }) {
  const [activeSubTab, setActiveSubTab] = useState('pricing'); // 'pricing', 'infrastructure', 'analytics'
  
  // Pricing States
  const [rates, setRates] = useState([]);
  const [pricingError, setPricingError] = useState(null);
  const [pricingSuccess, setPricingSuccess] = useState(null);
  const [updatingRateId, setUpdatingRateId] = useState(null);

  // Infrastructure States
  const [floorNumber, setFloorNumber] = useState('');
  const [infraError, setInfraError] = useState(null);
  const [infraSuccess, setInfraSuccess] = useState(null);
  const [infraLoading, setInfraLoading] = useState(false);

  const [spotFloorNumber, setSpotFloorNumber] = useState('1');
  const [spotNumber, setSpotNumber] = useState('');
  const [spotType, setSpotType] = useState('CAR');

  // Analytics States
  const [analytics, setAnalytics] = useState(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [analyticsError, setAnalyticsError] = useState(null);

  // Fetch Pricing Rates
  const fetchRates = async () => {
    try {
      const response = await apiFetch('/api/admin/pricing-rates');
      if (!response.ok) throw new Error('Failed to fetch pricing rates');
      const data = await response.json();
      setRates(data);
    } catch (err) {
      setPricingError(err.message);
    }
  };

  // Fetch Analytics
  const fetchAnalytics = async () => {
    setAnalyticsLoading(true);
    setAnalyticsError(null);
    try {
      const response = await apiFetch('/api/dashboard/analytics');
      if (!response.ok) throw new Error('Failed to fetch analytics data');
      const data = await response.json();
      setAnalytics(data);
    } catch (err) {
      setAnalyticsError(err.message);
    } finally {
      setAnalyticsLoading(false);
    }
  };

  useEffect(() => {
    fetchRates();
    fetchAnalytics();
  }, []);

  // Update Pricing Rate
  const handleUpdateRate = async (rate) => {
    setUpdatingRateId(rate.id);
    setPricingError(null);
    setPricingSuccess(null);
    try {
      const response = await apiFetch('/api/admin/pricing-rates', {
        method: 'PUT',
        body: JSON.stringify(rate)
      });
      if (!response.ok) throw new Error('Failed to update pricing rules');
      setPricingSuccess(`Pricing rules updated successfully for ${rate.vehicleType}!`);
      fetchRates();
      if (onConfigChange) onConfigChange();
    } catch (err) {
      setPricingError(err.message);
    } finally {
      setUpdatingRateId(null);
    }
  };

  // Add Floor
  const handleAddFloor = async (e) => {
    e.preventDefault();
    if (!floorNumber) return;
    setInfraLoading(true);
    setInfraError(null);
    setInfraSuccess(null);
    try {
      const response = await apiFetch('/api/admin/floors', {
        method: 'POST',
        body: JSON.stringify({ floorNumber: parseInt(floorNumber) })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to add floor');
      
      setInfraSuccess(`Floor ${floorNumber} created successfully with default spots!`);
      setFloorNumber('');
      if (onConfigChange) onConfigChange();
    } catch (err) {
      setInfraError(err.message);
    } finally {
      setInfraLoading(false);
    }
  };

  // Add Custom Spot
  const handleAddSpot = async (e) => {
    e.preventDefault();
    if (!spotNumber) return;
    setInfraLoading(true);
    setInfraError(null);
    setInfraSuccess(null);
    try {
      const response = await apiFetch('/api/admin/spots', {
        method: 'POST',
        body: JSON.stringify({
          floorNumber: parseInt(spotFloorNumber),
          spotNumber: parseInt(spotNumber),
          spotType
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to create custom spot');
      
      setInfraSuccess(`Spot ${spotNumber} (${spotType}) added to Floor ${spotFloorNumber}!`);
      setSpotNumber('');
      if (onConfigChange) onConfigChange();
    } catch (err) {
      setInfraError(err.message);
    } finally {
      setInfraLoading(false);
    }
  };

  const handleRateFieldChange = (index, field, value) => {
    const newRates = [...rates];
    newRates[index][field] = parseFloat(value) || 0;
    setRates(newRates);
  };

  return (
    <div className="glass-panel rounded-2xl p-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-slate-400 hover:text-white mb-2 text-xs font-medium transition-colors cursor-pointer"
          >
            &larr; Back to Dashboard
          </button>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Settings className="w-5 h-5 text-indigo-400" />
            Admin Settings & Analytics
          </h2>
          <p className="text-xs text-slate-400">Manage lot infrastructure, rates, and view revenue</p>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800/80">
          {[
            { id: 'pricing', label: 'Pricing Rules', icon: DollarSign },
            { id: 'infra', label: 'Infrastructure', icon: Layout },
            { id: 'analytics', label: 'Reports & Stats', icon: PieChart }
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveSubTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg font-medium text-xs transition-all duration-200 cursor-pointer flex items-center gap-1.5 ${
                  activeSubTab === tab.id
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Pricing Rules Content */}
      {activeSubTab === 'pricing' && (
        <div className="space-y-6">
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/60">
            <h3 className="font-semibold text-white mb-1 text-sm">Configure Pricing Module</h3>
            <p className="text-xs text-slate-400">Configure base rate (first hour) and incremental rates per category.</p>
          </div>

          {pricingError && (
            <div className="p-4 rounded-lg bg-rose-950/20 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              <span>{pricingError}</span>
            </div>
          )}

          {pricingSuccess && (
            <div className="p-4 rounded-lg bg-emerald-950/20 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" />
              <span>{pricingSuccess}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {rates.map((rate, index) => (
              <div key={rate.id} className="glass-card rounded-xl p-5 border border-slate-800/40 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 uppercase tracking-widest">
                    {rate.vehicleType}
                  </span>
                  <div className="space-y-4 mt-4">
                    <div>
                      <label className="block text-[10px] text-slate-400 font-semibold mb-1 uppercase">
                        First Hour Rate (₹)
                      </label>
                      <input
                        type="number"
                        value={rate.baseRate}
                        onChange={(e) => handleRateFieldChange(index, 'baseRate', e.target.value)}
                        className="w-full glass-input text-sm text-center py-1.5"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 font-semibold mb-1 uppercase">
                        Add. Hour Rate (₹)
                      </label>
                      <input
                        type="number"
                        value={rate.additionalHourlyRate}
                        onChange={(e) => handleRateFieldChange(index, 'additionalHourlyRate', e.target.value)}
                        className="w-full glass-input text-sm text-center py-1.5"
                      />
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handleUpdateRate(rate)}
                  className="w-full glass-btn-primary mt-6 text-xs py-2"
                  disabled={updatingRateId === rate.id}
                >
                  <Save className="w-3.5 h-3.5" />
                  {updatingRateId === rate.id ? 'Saving...' : 'Update Rates'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Infrastructure Layout Management */}
      {activeSubTab === 'infra' && (
        <div className="space-y-8">
          {infraError && (
            <div className="p-4 rounded-lg bg-rose-950/20 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              <span>{infraError}</span>
            </div>
          )}

          {infraSuccess && (
            <div className="p-4 rounded-lg bg-emerald-950/20 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" />
              <span>{infraSuccess}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Add Floor */}
            <div className="glass-card rounded-xl p-5 border border-slate-800/40">
              <h3 className="font-semibold text-white mb-2 text-sm flex items-center gap-1.5">
                <Landmark className="w-4 h-4 text-indigo-400" />
                Add New Floor
              </h3>
              <p className="text-xs text-slate-400 mb-4">
                Registers a new parking level. By default, 12 spots (5 Cars, 5 Bikes, 2 Trucks) will be pre-allocated automatically.
              </p>
              
              <form onSubmit={handleAddFloor} className="space-y-4">
                <div>
                  <label className="block text-[10px] text-slate-400 font-semibold mb-1 uppercase">
                    Floor Level Number
                  </label>
                  <input
                    type="number"
                    value={floorNumber}
                    onChange={(e) => setFloorNumber(e.target.value)}
                    placeholder="e.g. 4"
                    className="w-full glass-input text-sm"
                    required
                    disabled={infraLoading}
                  />
                </div>
                <button
                  type="submit"
                  className="w-full glass-btn-primary text-xs py-2"
                  disabled={infraLoading}
                >
                  <Plus className="w-3.5 h-3.5" />
                  {infraLoading ? 'Adding...' : 'Add Floor Level'}
                </button>
              </form>
            </div>

            {/* Add Custom Spot */}
            <div className="glass-card rounded-xl p-5 border border-slate-800/40">
              <h3 className="font-semibold text-white mb-2 text-sm flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-indigo-400" />
                Add Custom Parking Slot
              </h3>
              <p className="text-xs text-slate-400 mb-4">
                Add an individual custom spot to any existing floor.
              </p>

              <form onSubmit={handleAddSpot} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] text-slate-400 font-semibold mb-1 uppercase">
                      Select Floor
                    </label>
                    <input
                      type="number"
                      value={spotFloorNumber}
                      onChange={(e) => setSpotFloorNumber(e.target.value)}
                      placeholder="e.g. 1"
                      className="w-full glass-input text-sm"
                      required
                      disabled={infraLoading}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400 font-semibold mb-1 uppercase">
                      Spot Slot Number
                    </label>
                    <input
                      type="number"
                      value={spotNumber}
                      onChange={(e) => setSpotNumber(e.target.value)}
                      placeholder="e.g. 15"
                      className="w-full glass-input text-sm"
                      required
                      disabled={infraLoading}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] text-slate-400 font-semibold mb-1 uppercase">
                    Allowed Vehicle Category
                  </label>
                  <select
                    value={spotType}
                    onChange={(e) => setSpotType(e.target.value)}
                    className="w-full glass-input text-sm bg-slate-950"
                    disabled={infraLoading}
                  >
                    <option value="CAR">Car</option>
                    <option value="BIKE">Bike</option>
                    <option value="TRUCK">Truck</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full glass-btn-primary text-xs py-2"
                  disabled={infraLoading}
                >
                  <Plus className="w-3.5 h-3.5" />
                  {infraLoading ? 'Creating...' : 'Create Parking Spot'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Analytics Dashboard */}
      {activeSubTab === 'analytics' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center mb-4">
            <span className="text-xs text-slate-400">Lot activity & earnings history</span>
            <button
              onClick={fetchAnalytics}
              className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 cursor-pointer"
              disabled={analyticsLoading}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reload Stats
            </button>
          </div>

          {analyticsError && (
            <div className="p-4 rounded-lg bg-rose-950/20 border border-rose-500/30 text-rose-300 text-xs">
              {analyticsError}
            </div>
          )}

          {analyticsLoading || !analytics ? (
            <div className="text-center py-12 text-slate-500">
              Loading analytics and reports...
            </div>
          ) : (
            <div className="space-y-8">
              {/* Cards Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-4">
                  <span className="text-[10px] text-slate-400 font-semibold block mb-1 uppercase">
                    Parkings Registered Today
                  </span>
                  <span className="text-xl font-bold text-white">
                    {analytics.totalVehiclesParkedToday}
                  </span>
                </div>
                <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-4">
                  <span className="text-[10px] text-slate-400 font-semibold block mb-1 uppercase">
                    Revenue Generated Today
                  </span>
                  <span className="text-xl font-bold text-emerald-400">
                    ₹{analytics.totalRevenueGeneratedToday.toFixed(2)}
                  </span>
                </div>
                <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-4">
                  <span className="text-[10px] text-slate-400 font-semibold block mb-1 uppercase">
                    Most Active Floor
                  </span>
                  <span className="text-xl font-bold text-indigo-400">
                    Floor {analytics.mostUsedFloor}
                  </span>
                </div>
                <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-4">
                  <span className="text-[10px] text-slate-400 font-semibold block mb-1 uppercase">
                    Dominant Vehicle Category
                  </span>
                  <span className="text-xl font-bold text-white capitalize">
                    {analytics.mostUsedVehicleType.toLowerCase()}
                  </span>
                </div>
              </div>

              {/* Revenue Period Aggregations */}
              <div className="glass-card rounded-xl p-6 border border-slate-800/40">
                <h3 className="font-semibold text-white mb-4 text-sm flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-indigo-400" />
                  Revenue Summary Reports
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-900 text-center">
                    <span className="text-xs text-slate-400 font-medium block mb-1">Daily Revenue</span>
                    <span className="text-2xl font-bold text-emerald-400">
                      ₹{analytics.revenueDaily.toFixed(2)}
                    </span>
                  </div>
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-900 text-center">
                    <span className="text-xs text-slate-400 font-medium block mb-1">Weekly Revenue (7 Days)</span>
                    <span className="text-2xl font-bold text-emerald-400">
                      ₹{analytics.revenueWeekly.toFixed(2)}
                    </span>
                  </div>
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-900 text-center">
                    <span className="text-xs text-slate-400 font-medium block mb-1">Monthly Revenue (30 Days)</span>
                    <span className="text-2xl font-bold text-emerald-400">
                      ₹{analytics.revenueMonthly.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
