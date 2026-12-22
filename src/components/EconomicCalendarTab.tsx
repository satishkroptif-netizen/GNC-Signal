import React, { useState } from 'react';
import { ECONOMIC_EVENTS } from '../utils/economicCalendarData';
import { EconomicEvent } from '../types';
import {
  Calendar,
  Filter,
  Zap,
  Coins,
  Info,
} from 'lucide-react';

export const EconomicCalendarTab: React.FC = () => {
  const [filterImpact, setFilterImpact] = useState<'ALL' | 'HIGH' | 'MED' | 'LOW'>('ALL');
  const [selectedEvent, setSelectedEvent] = useState<EconomicEvent>(ECONOMIC_EVENTS[0]);

  const filteredEvents =
    filterImpact === 'ALL' ? ECONOMIC_EVENTS : ECONOMIC_EVENTS.filter((e) => e.impact === filterImpact);

  return (
    <div className="space-y-6 max-w-[1720px] mx-auto pb-12">
      <header className="bg-[#0e1627] border border-[#1e2d47] rounded-2xl p-5 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-[#FFB800] to-[#FF9100] p-0.5">
            <div className="w-full h-full bg-[#0b101c] rounded-[10px] flex items-center justify-center">
              <Calendar className="w-6 h-6 text-[#FFB800]" aria-hidden="true" />
            </div>
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-white tracking-tight">
              Macroeconomic calendar (sample)
            </h1>
            <p className="text-xs text-gray-300 max-w-2xl">
              Sample events with notes on how macro releases can affect crypto and bullion. This is
              not a live calendar and not a release feed.
            </p>
          </div>
        </div>

        <div
          className="flex items-center gap-1.5 bg-[#090e18] p-1 rounded-xl border border-[#1b263b] text-xs font-semibold"
          role="group"
          aria-label="Filter events by impact"
        >
          <span className="text-gray-300 px-2 flex items-center gap-1">
            <Filter className="w-3 h-3" aria-hidden="true" /> Impact:
          </span>
          {(['ALL', 'HIGH', 'MED', 'LOW'] as const).map((impact) => (
            <button
              type="button"
              key={impact}
              onClick={() => setFilterImpact(impact)}
              aria-pressed={filterImpact === impact}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                filterImpact === impact
                  ? impact === 'HIGH'
                    ? 'bg-[#FF3366] text-white shadow'
                    : impact === 'MED'
                    ? 'bg-[#FFB800] text-black font-bold shadow'
                    : 'bg-[#2962FF] text-white shadow'
                  : 'text-gray-300 hover:text-white'
              }`}
            >
              {impact}
            </button>
          ))}
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section
          className="lg:col-span-2 bg-[#0e1627] rounded-2xl border border-[#1d2d47] p-5 shadow-xl overflow-hidden"
          aria-labelledby="calendar-table-heading"
        >
          <h2
            id="calendar-table-heading"
            className="text-base font-bold text-white mb-3 flex flex-wrap items-center justify-between gap-2"
          >
            <span>Upcoming sample releases</span>
            <span className="text-xs font-mono text-gray-300 font-normal">
              Showing {filteredEvents.length} events
            </span>
          </h2>

          <p className="mb-4 text-xs text-gray-200 bg-[#0b101c] border border-[#1c2940] rounded-lg px-3 py-2 flex items-start gap-2">
            <Info className="w-4 h-4 text-[#FFB800] shrink-0 mt-0.5" aria-hidden="true" />
            Sample data. Dates count forward from today. Forecasts and previous values are
            illustrative, not live releases.
          </p>

          <div
            className="overflow-x-auto"
            role="region"
            aria-label="Sample economic events table. Scroll sideways to see all columns."
            tabIndex={0}
          >
            <table className="w-full text-left text-xs font-mono">
              <caption className="sr-only">
                Sample economic calendar with date, currency, impact, event, actual, forecast and
                previous values
              </caption>
              <thead>
                <tr className="border-b border-[#1c2940] text-gray-300 text-[11px]">
                  <th scope="col" className="pb-3 pl-3">Date and time</th>
                  <th scope="col" className="pb-3">Currency</th>
                  <th scope="col" className="pb-3">Impact</th>
                  <th scope="col" className="pb-3">Event</th>
                  <th scope="col" className="pb-3">Actual</th>
                  <th scope="col" className="pb-3">Forecast</th>
                  <th scope="col" className="pb-3">Previous</th>
                  <th scope="col" className="pb-3">Analysis</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#152035]">
                {filteredEvents.map((event) => {
                  const isSelected = selectedEvent.id === event.id;
                  return (
                    <tr
                      key={event.id}
                      className={isSelected ? 'bg-[#15223a]' : 'hover:bg-[#111a2d]'}
                    >
                      <td className="py-3 pl-3">
                        <div className="font-bold text-white whitespace-nowrap">{event.date}</div>
                        <div className="text-[11px] text-gray-300">{event.time}</div>
                      </td>
                      <td className="py-3">
                        <span className="bg-[#1b263b] text-gray-100 px-1.5 py-0.5 rounded text-[10px] font-bold">
                          {event.currency}
                        </span>
                      </td>
                      <td className="py-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            event.impact === 'HIGH'
                              ? 'bg-[#FF3366]/20 text-[#FF8099] border border-[#FF3366]/40'
                              : event.impact === 'MED'
                              ? 'bg-[#FFB800]/20 text-[#FFB800]'
                              : 'bg-blue-500/20 text-blue-300'
                          }`}
                        >
                          {event.impact}
                        </span>
                      </td>
                      <td className="py-3 font-sans font-semibold text-gray-100 max-w-[220px]">
                        {event.title}
                      </td>
                      <td className="py-3 font-bold text-[#4ADE80]">{event.actual || '—'}</td>
                      <td className="py-3 text-gray-200">{event.forecast}</td>
                      <td className="py-3 text-gray-300">{event.previous}</td>
                      <td className="py-3">
                        <button
                          type="button"
                          onClick={() => setSelectedEvent(event)}
                          aria-label={`View impact analysis for ${event.title}`}
                          aria-pressed={isSelected}
                          className="text-[#00E5FF] hover:underline text-[11px] whitespace-nowrap"
                        >
                          View impact →
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section
          className="bg-[#0e1627] rounded-2xl border border-[#1d2d47] p-5 shadow-xl space-y-4"
          aria-labelledby="event-analysis-heading"
          aria-live="polite"
        >
          <div className="border-b border-[#1c2940] pb-3">
            <span className="text-[11px] font-mono uppercase tracking-wider text-gray-300">
              Macro analysis breakdown
            </span>
            <h2 id="event-analysis-heading" className="text-base font-extrabold text-white mt-1">
              {selectedEvent.title}
            </h2>
            <p className="flex flex-wrap items-center gap-2 mt-2 font-mono text-xs text-gray-300">
              <span>
                {selectedEvent.country} ({selectedEvent.currency})
              </span>
              <span aria-hidden="true">•</span>
              <span>
                {selectedEvent.date} at {selectedEvent.time}
              </span>
            </p>
          </div>

          <div className="bg-[#0b101c] p-4 rounded-xl border border-[#1b2840] space-y-2">
            <h3 className="flex items-center gap-2 text-xs font-bold text-[#00E5FF]">
              <Zap className="w-4 h-4" aria-hidden="true" />
              <span>Possible impact on crypto (BTC / ETH / SOL)</span>
            </h3>
            <p className="text-xs text-gray-200 leading-relaxed">{selectedEvent.cryptoImpact}</p>
          </div>

          <div className="bg-[#0b101c] p-4 rounded-xl border border-[#1b2840] space-y-2">
            <h3 className="flex items-center gap-2 text-xs font-bold text-[#FFB800]">
              <Coins className="w-4 h-4" aria-hidden="true" />
              <span>Possible impact on metals (gold / silver)</span>
            </h3>
            <p className="text-xs text-gray-200 leading-relaxed">{selectedEvent.metalImpact}</p>
          </div>

          <dl className="grid grid-cols-2 gap-3 pt-2 text-xs font-mono">
            <div className="bg-[#121c32] p-3 rounded-lg border border-[#1f2d48]">
              <dt className="text-gray-300 text-[11px]">Sample forecast</dt>
              <dd className="text-base font-bold text-white">{selectedEvent.forecast}</dd>
            </div>
            <div className="bg-[#121c32] p-3 rounded-lg border border-[#1f2d48]">
              <dt className="text-gray-300 text-[11px]">Sample previous</dt>
              <dd className="text-base font-bold text-gray-200">{selectedEvent.previous}</dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  );
};
