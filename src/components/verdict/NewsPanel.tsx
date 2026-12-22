import React from 'react';
import { NewsItem } from '../../types';
import { Newspaper, Info } from 'lucide-react';

interface NewsPanelProps {
  news: NewsItem[];
}

const sentimentClass: Record<NewsItem['sentiment'], string> = {
  BULLISH: 'bg-[#00E676]/20 text-[#00E676]',
  BEARISH: 'bg-[#FF3366]/20 text-[#FF3366]',
  MACRO_ALERT: 'bg-[#FFB800]/20 text-[#FFB800]',
  NEUTRAL: 'bg-gray-700 text-gray-200',
};

export const NewsPanel: React.FC<NewsPanelProps> = ({ news }) => (
  <section
    className="bg-[#0e1627] rounded-2xl border border-[#1d2d47] p-6 shadow-xl"
    aria-labelledby="news-heading"
  >
    <div className="flex flex-wrap items-center justify-between gap-3 mb-2 pb-3 border-b border-[#1b2a43]">
      <div className="flex items-center gap-2">
        <Newspaper className="w-5 h-5 text-[#FFB800]" aria-hidden="true" />
        <h2 id="news-heading" className="text-base font-extrabold text-white">
          Market headlines
        </h2>
      </div>
      <span className="text-[11px] font-mono text-[#FFB800] flex items-center gap-1">
        <Info className="w-3.5 h-3.5" aria-hidden="true" />
        Sample content — not a live news feed
      </span>
    </div>

    <p className="text-xs text-gray-300 mb-4">
      These headlines are fixed demo text. They do not update and are not used as trading advice.
    </p>

    <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {news.map((item) => (
        <li
          key={item.id}
          className="bg-[#0b101c] p-4 rounded-xl border border-[#19253d] flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-[11px] font-mono font-bold text-gray-300">
                {item.source} · {item.timestamp}
              </span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded font-mono ${
                  sentimentClass[item.sentiment]
                }`}
              >
                {item.sentiment.replace('_', ' ')}
              </span>
            </div>
            <h3 className="text-sm font-bold text-white mb-2 leading-snug">{item.title}</h3>
            <p className="text-xs text-gray-300 leading-relaxed mb-3">{item.summary}</p>
          </div>
          <div className="text-[11px] font-mono text-[#00E5FF] pt-2 border-t border-[#162136]">
            Asset: {item.relatedAsset}
          </div>
        </li>
      ))}
    </ul>
  </section>
);
