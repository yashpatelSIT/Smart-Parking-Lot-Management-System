import React, { useState } from 'react';
import { Layers, Square, Info, Car, Bike, Truck } from 'lucide-react';

export default function VisualMapView({ floorsData, activeTickets }) {
  const [selectedFloor, setSelectedFloor] = useState(1);

  // Group all spots by floor
  const floors = floorsData || [];
  
  // Find current floor object
  const currentFloor = floors.find(f => f.floorNumber === selectedFloor);
  const spots = currentFloor ? currentFloor.spots : [];

  // Helper to find parked vehicle details for an occupied spot
  const getTicketForSpot = (spotId) => {
    return (activeTickets || []).find(t => t.floorNumber === selectedFloor && t.spotNumber === spotId);
  };

  const getSpotIcon = (type) => {
    switch (type) {
      case 'BIKE':
        return <Bike className="w-5 h-5 text-slate-300" />;
      case 'TRUCK':
        return <Truck className="w-5 h-5 text-slate-300" />;
      case 'CAR':
      default:
        return <Car className="w-5 h-5 text-slate-300" />;
    }
  };

  return (
    <div className="glass-panel rounded-2xl p-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-semibold text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-400" />
            Parking Floor Map
          </h2>
          <p className="text-sm text-slate-400">Visual representation of real-time spot occupancy</p>
        </div>

        {/* Floor Selection Tabs */}
        <div className="flex bg-slate-950/80 p-1 rounded-xl border border-slate-800/80">
          {floors.map(floor => (
            <button
              key={floor.floorNumber}
              onClick={() => setSelectedFloor(floor.floorNumber)}
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 cursor-pointer ${
                selectedFloor === floor.floorNumber
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Floor {floor.floorNumber}
            </button>
          ))}
        </div>
      </div>

      {/* Grid Layout of Spots */}
      {spots.length === 0 ? (
        <div className="text-center py-12 text-slate-500">
          No parking spots registered on Floor {selectedFloor}. Add some in the Admin panel!
        </div>
      ) : (
        <div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {spots.map(spot => {
              const isOccupied = spot.status === 'OCCUPIED';
              const ticket = isOccupied ? getTicketForSpot(spot.spotNumber) : null;
              
              return (
                <div
                  key={spot.id}
                  className={`relative flex flex-col justify-between p-4 rounded-xl border transition-all duration-300 ${
                    isOccupied
                      ? 'bg-rose-950/20 border-rose-500/30 hover:border-rose-500/50'
                      : 'bg-emerald-950/20 border-emerald-500/30 hover:border-emerald-500/50'
                  }`}
                >
                  {/* Status Indicator Bar */}
                  <div className={`absolute top-0 left-0 right-0 h-1.5 rounded-t-xl ${
                    isOccupied ? 'bg-rose-500' : 'bg-emerald-500'
                  }`} />

                  <div className="flex items-center justify-between mb-3 mt-1">
                    <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-950/60 border border-slate-800 text-slate-300">
                      Spot {spot.spotNumber}
                    </span>
                    <span className={`p-1.5 rounded-lg bg-slate-950/40 border border-slate-800/40`}>
                      {getSpotIcon(spot.spotType)}
                    </span>
                  </div>

                  {isOccupied ? (
                    <div className="mt-2">
                      <div className="text-sm font-bold text-rose-300 truncate tracking-wider">
                        {ticket ? ticket.vehicleNumber : 'OCCUPIED'}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-1 font-mono">
                        {ticket ? `In: ${ticket.formattedDuration}` : 'No ticket details'}
                      </div>
                    </div>
                  ) : (
                    <div className="mt-2">
                      <div className="text-sm font-medium text-emerald-400">
                        AVAILABLE
                      </div>
                      <div className="text-[10px] text-slate-500 mt-1 uppercase">
                        {spot.spotType} ONLY
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Map Legend */}
          <div className="flex flex-wrap items-center gap-6 mt-8 pt-6 border-t border-slate-800/40 text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-emerald-500" />
              <span>Available Spots</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-rose-500" />
              <span>Occupied Spots</span>
            </div>
            <div className="flex items-center gap-4 border-l border-slate-800/80 pl-6">
              <div className="flex items-center gap-1.5">
                <Car className="w-4 h-4 text-slate-400" />
                <span>Car Spot</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Bike className="w-4 h-4 text-slate-400" />
                <span>Bike Spot</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-slate-400" />
                <span>Truck Spot</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
