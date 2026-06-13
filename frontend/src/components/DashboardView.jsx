import React from 'react';
import { ShieldCheck, Flame, Users, Landmark, AlertCircle, Car, Bike, Truck, ArrowRightLeft } from 'lucide-react';
import VisualMapView from './VisualMapView';

export default function DashboardView({ summary, activeTickets, onNavigate }) {
  const stats = summary || {
    floorWise: [],
    vehicleWise: {},
    totalSpots: 0,
    occupiedSpots: 0,
    availableSpots: 0,
    occupancyPercentage: 0.0
  };

  const getVehicleStats = (type) => {
    return stats.vehicleWise[type] || { total: 0, available: 0 };
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Total Occupancy Card */}
        <div className="glass-panel rounded-2xl p-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5">
            <Flame className="w-24 h-24 text-white" />
          </div>
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium text-slate-400">Total Occupancy</span>
            <span className="text-xs px-2 py-1 rounded bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-semibold">
              Live Rate
            </span>
          </div>
          <div className="flex items-end gap-2 mb-2">
            <span className="text-4xl font-extrabold text-white tracking-tight">
              {stats.occupancyPercentage}%
            </span>
            <span className="text-slate-400 text-sm mb-1">
              ({stats.occupiedSpots}/{stats.totalSpots} spots)
            </span>
          </div>
          {/* Progress bar */}
          <div className="w-full bg-slate-950/80 h-2 rounded-full overflow-hidden border border-slate-800">
            <div 
              className="bg-indigo-600 h-full rounded-full transition-all duration-500" 
              style={{ width: `${stats.occupancyPercentage}%` }}
            />
          </div>
        </div>

        {/* Car spots availability */}
        <div className="glass-panel rounded-2xl p-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5">
            <Car className="w-24 h-24 text-white" />
          </div>
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium text-slate-400">Car Spots Available</span>
            <span className="p-1.5 rounded-lg bg-indigo-600/10 border border-indigo-600/20 text-indigo-400">
              <Car className="w-5 h-5" />
            </span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-4xl font-extrabold text-white tracking-tight">
              {getVehicleStats('CAR').available}
            </span>
            <span className="text-slate-400 text-sm">
              / {getVehicleStats('CAR').total} total
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-3">
            {getVehicleStats('CAR').total - getVehicleStats('CAR').available} cars currently parked
          </p>
        </div>

        {/* Bike spots availability */}
        <div className="glass-panel rounded-2xl p-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5">
            <Bike className="w-24 h-24 text-white" />
          </div>
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium text-slate-400">Bike Spots Available</span>
            <span className="p-1.5 rounded-lg bg-emerald-600/10 border border-emerald-600/20 text-emerald-400">
              <Bike className="w-5 h-5" />
            </span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-4xl font-extrabold text-white tracking-tight">
              {getVehicleStats('BIKE').available}
            </span>
            <span className="text-slate-400 text-sm">
              / {getVehicleStats('BIKE').total} total
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-3">
            {getVehicleStats('BIKE').total - getVehicleStats('BIKE').available} bikes currently parked
          </p>
        </div>

        {/* Truck spots availability */}
        <div className="glass-panel rounded-2xl p-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5">
            <Truck className="w-24 h-24 text-white" />
          </div>
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium text-slate-400">Truck Spots Available</span>
            <span className="p-1.5 rounded-lg bg-rose-600/10 border border-rose-600/20 text-rose-400">
              <Truck className="w-5 h-5" />
            </span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-4xl font-extrabold text-white tracking-tight">
              {getVehicleStats('TRUCK').available}
            </span>
            <span className="text-slate-400 text-sm">
              / {getVehicleStats('TRUCK').total} total
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-3">
            {getVehicleStats('TRUCK').total - getVehicleStats('TRUCK').available} trucks currently parked
          </p>
        </div>

      </div>

      {/* Main Panel grid: Map on left, Floor list on right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Visual Map Column */}
        <div className="lg:col-span-2">
          <VisualMapView floorsData={stats.floorWise} activeTickets={activeTickets} />
        </div>

        {/* Floor Availability Table */}
        <div className="glass-panel rounded-2xl p-6 h-fit">
          <h2 className="text-xl font-semibold text-white flex items-center gap-2 mb-2">
            <Landmark className="w-5 h-5 text-indigo-400" />
            Floor Overview
          </h2>
          <p className="text-sm text-slate-400 mb-6">Real-time status for each floor level</p>
          
          <div className="space-y-4">
            {stats.floorWise.map(floor => {
              const used = floor.totalSpots - floor.availableSpots;
              const pct = floor.totalSpots > 0 ? (used / floor.totalSpots) * 100 : 0;
              
              return (
                <div key={floor.floorNumber} className="glass-card rounded-xl p-4 border border-slate-800/40">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-semibold text-white">Floor {floor.floorNumber}</span>
                    <span className="text-sm font-semibold text-slate-300">
                      {floor.availableSpots} / {floor.totalSpots} Free
                    </span>
                  </div>
                  
                  {/* Progress track */}
                  <div className="w-full bg-slate-950/80 h-1.5 rounded-full overflow-hidden border border-slate-900/60">
                    <div 
                      className={`h-full rounded-full transition-all duration-300 ${
                        pct > 80 ? 'bg-rose-500' : pct > 50 ? 'bg-amber-500' : 'bg-emerald-500'
                      }`} 
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <div className="flex justify-between text-[10px] text-slate-400 mt-2">
                    <span>{used} spots occupied</span>
                    <span>{Math.round(pct)}% capacity used</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 pt-6 border-t border-slate-800/40 flex gap-4">
            <button
              onClick={() => onNavigate('entry')}
              className="flex-1 glass-btn-primary text-sm py-2"
            >
              Park Vehicle
            </button>
            <button
              onClick={() => onNavigate('exit')}
              className="flex-1 glass-btn-secondary text-sm py-2"
            >
              Exit Vehicle
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
