import React, { useState } from 'react';
import { ECONOMIC_EVENTS } from '../utils/economicCalendarData';
import { EconomicEvent } from '../types';
import { 
  Calendar, 
  AlertTriangle, 
  TrendingUp, 
  Globe, 
  Coins, 
  Filter, 
  Clock, 
  Zap,
  Info
} from 'lucide-react';

export const EconomicCalendarTab: React.FC = () => {
  const [filterImpact, setFilterImpact] = useState<'ALL' | 'HIGH' | 'MED' | 'LOW'>('ALL');
  const [selectedEvent, setSelectedEvent] = useState<EconomicEvent>(ECONOMIC_EVENTS[0]);

  const filteredEvents = filterImpact === 'ALL'
    ? ECONOMIC_EVENTS
    : ECONOMIC_EVENTS.filter(e => e.impact === filterImpact);

  return (
    <div className="space-y-6 max-w-[1720px] mx-auto pb-12">
      
      {/* Header */}
      <div className="bg-[#0e1627] border border-[#1e2d47] rounded-2xl p-5 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-[#FFB800] to-[#FF9100] p-0.5 shadow-lg shadow-[#FFB800]/20">
            <div className="w-full h-full bg-[#0b101c] rounded-[10px] flex items-center justify-center">
              <Calendar className="w-6 h-6 text-[#FFB800]" />
            </div>
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-white tracking-tight">
              Global Macroeconomic Calendar
            </h1>
            <p className="text-xs text-gray-400">
              High-impact sovereign monetary releases, FOMC interest rate meetings, CPI/PPI inflation, and their direct causal impact on Crypto and Bullion.
            </p>
          </div>
        </div>

        {/* Impact Filter */}
        <div className="flex items-center gap-1.5 bg-[#090e18] p-1 rounded-xl border border-[#1b263b] text-xs font-semibold">
          <span className="text-gray-400 px-2 flex items-center gap-1">
            <Filter className="w-3 h-3" /> Impact:
          </span>
          {(['ALL', 'HIGH', 'MED', 'LOW'] as const).map(impact => (
            <button
              key={impact}
              onClick={() => setFilterImpact(impact)}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                filterImpact === impact
                  ? impact === 'HIGH'
                    ? 'bg-[#FF3366] text-white shadow'
                    : impact === 'MED'
                    ? 'bg-[#FFB800] text-black font-bold shadow'
                    : 'bg-[#2962FF] text-white shadow'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {impact}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Events Table (2 cols on large screen) */}
        <div className="lg:col-span-2 bg-[#0e1627] rounded-2xl border border-[#1d2d47] p-5 shadow-xl overflow-hidden">
          <h2 className="text-base font-bold text-white mb-4 flex items-center justify-between">
            <span>Upcoming Economic Releases</span>
            <span className="text-xs font-mono text-gray-400">Showing {filteredEvents.length} events</span>
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-[#1c2940] text-gray-400 text-[11px]">
                  <th className="pb-3 pl-3">Date / Time</th>
                  <th className="pb-3">Cur</th>
                  <th className="pb-3">Impact</th>
                  <th className="pb-3">Event</th>
                  <th className="pb-3">Actual</th>
                  <th className="pb-3">Forecast</th>
                  <th className="pb-3">Previous</th>
                  <th className="pb-3">Analysis</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#152035]">
                {filteredEvents.map(event => {
                  const isSelected = selectedEvent.id === event.id;

                  return (
                    <tr
                      key={event.id}
                      onClick={() => setSelectedEvent(event)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-[#15223a]' : 'hover:bg-[#111a2d]'
                      }`}
                    >
                      <td className="py-3 pl-3">
                        <div className="font-bold text-white">{event.date}</div>
                        <div className="text-[10px] text-gray-400">{event.time}</div>
                      </td>
                      <td className="py-3">
                        <span className="bg-[#1b263b] text-gray-200 px-1.5 py-0.5 rounded text-[10px] font-bold">
                          {event.currency}
                        </span>
                      </td>
                      <td className="py-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          event.impact === 'HIGH'
                            ? 'bg-[#FF3366]/20 text-[#FF3366] border border-[#FF3366]/40'
                            : event.impact === 'MED'
                            ? 'bg-[#FFB800]/20 text-[#FFB800]'
                            : 'bg-blue-500/20 text-blue-400'
                        }`}>
                          {event.impact}
                        </span>
                      </td>
                      <td className="py-3 font-sans font-semibold text-gray-200 max-w-[200px]">
                        {event.title}
                      </td>
                      <td className="py-3 font-bold text-[#00E676]">
                        {event.actual || '—'}
                      </td>
                      <td className="py-3 text-gray-300">
                        {event.forecast}
                      </td>
                      <td className="py-3 text-gray-400">
                        {event.previous}
                      </td>
                      <td className="py-3">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedEvent(event);
                          }}
                          className="text-[#00E5FF] hover:underline text-[11px]"
                        >
                          View Impact →
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Selected Event Detailed Impact Breakdown */}
        <div className="bg-[#0e1627] rounded-2xl border border-[#1d2d47] p-5 shadow-xl space-y-4">
          <div className="border-b border-[#1c2940] pb-3">
            <span className="text-[11px] font-mono uppercase tracking-wider text-gray-400">
              Macro Intelligence Breakdown
            </span>
            <h3 className="text-base font-extrabold text-white mt-1">
              {selectedEvent.title}
            </h3>
            <div className="flex items-center gap-2 mt-2 font-mono text-xs text-gray-400">
              <span>{selectedEvent.country} ({selectedEvent.currency})</span>
              <span>•</span>
              <span>{selectedEvent.date} @ {selectedEvent.time}</span>
            </div>
          </div>

          {/* Crypto Impact Card */}
          <div className="bg-[#0b101c] p-4 rounded-xl border border-[#1b2840] space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#00E5FF]">
              <Zap className="w-4 h-4" />
              <span>Direct Impact on Crypto (BTC / ETH / SOL)</span>
            </div>
            <p className="text-xs text-gray-300 leading-relaxed">
              {selectedEvent.cryptoImpact}
            </p>
          </div>

          {/* Precious Metals Impact Card */}
          <div className="bg-[#0b101c] p-4 rounded-xl border border-[#1b2840] space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#FFB800]">
              <Coins className="w-4 h-4" />
              <span>Direct Impact on Precious Metals (Gold / Silver)</span>
            </div>
            <p className="text-xs text-gray-300 leading-relaxed">
              {selectedEvent.metalImpact}
            </p>
          </div>

          {/* Forecast vs Previous Metrics */}
          <div className="grid grid-cols-2 gap-3 pt-2 text-xs font-mono">
            <div className="bg-[#121c32] p-3 rounded-lg border border-[#1f2d48]">
              <span className="text-gray-400 text-[10px] block">Market Forecast</span>
              <span className="text-base font-bold text-white">{selectedEvent.forecast}</span>
            </div>
            <div className="bg-[#121c32] p-3 rounded-lg border border-[#1f2d48]">
              <span className="text-gray-400 text-[10px] block">Previous Release</span>
              <span className="text-base font-bold text-gray-300">{selectedEvent.previous}</span>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
