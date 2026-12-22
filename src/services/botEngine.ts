import { BotPosition, BotMetrics, Timeframe } from '../types';

const INITIAL_BALANCE = 50000;

/**
 * Pre-seeded closed paper trades for the demo journal. These are sample history, not real trades.
 * No open positions are seeded: live prices move away from sample levels and would close them at once.
 * Open positions come from the "Bot trade" and "Test trade" actions.
 */
export const INITIAL_BOT_POSITIONS: BotPosition[] = [
  {
    id: 'pos-hist-1',
    symbol: 'BTCUSDT',
    timeframe: '1h',
    side: 'BUY',
    entryPrice: 74850.0,
    currentPrice: 75485.0,
    stopLoss: 73900.0,
    takeProfit: 75980.0,
    sizeUsd: 2500,
    unrealizedPnl: 0,
    unrealizedPnlPercent: 0,
    status: 'CLOSED',
    openTime: Date.now() - 1000 * 60 * 60 * 18,
    closeTime: Date.now() - 1000 * 60 * 60 * 4,
    closePrice: 75980.0,
    closeReason: 'TP_HIT',
    realizedPnl: 37.74,
    realizedPnlPercent: 1.51,
  },
  {
    id: 'pos-hist-2',
    symbol: 'PAXGUSDT',
    timeframe: '4h',
    side: 'BUY',
    entryPrice: 4065.0,
    currentPrice: 4106.57,
    stopLoss: 4020.0,
    takeProfit: 4115.0,
    sizeUsd: 2500,
    unrealizedPnl: 0,
    unrealizedPnlPercent: 0,
    status: 'CLOSED',
    openTime: Date.now() - 1000 * 60 * 60 * 36,
    closeTime: Date.now() - 1000 * 60 * 60 * 10,
    closePrice: 4115.0,
    closeReason: 'TP_HIT',
    realizedPnl: 30.75,
    realizedPnlPercent: 1.23,
  },
  {
    id: 'pos-hist-3',
    symbol: 'SOLUSDT',
    timeframe: '15m',
    side: 'BUY',
    entryPrice: 86.2,
    currentPrice: 87.85,
    stopLoss: 84.5,
    takeProfit: 88.4,
    sizeUsd: 2000,
    unrealizedPnl: 0,
    unrealizedPnlPercent: 0,
    status: 'CLOSED',
    openTime: Date.now() - 1000 * 60 * 60 * 12,
    closeTime: Date.now() - 1000 * 60 * 60 * 8,
    closePrice: 88.4,
    closeReason: 'TP_HIT',
    realizedPnl: 51.04,
    realizedPnlPercent: 2.55,
  },
  {
    id: 'pos-hist-4',
    symbol: 'ETHUSDT',
    timeframe: '15m',
    side: 'SELL',
    entryPrice: 2165.0,
    currentPrice: 2147.8,
    stopLoss: 2195.0,
    takeProfit: 2110.0,
    sizeUsd: 2000,
    unrealizedPnl: 0,
    unrealizedPnlPercent: 0,
    status: 'CLOSED',
    openTime: Date.now() - 1000 * 60 * 60 * 22,
    closeTime: Date.now() - 1000 * 60 * 60 * 19,
    closePrice: 2195.0,
    closeReason: 'SL_HIT',
    realizedPnl: -27.71,
    realizedPnlPercent: -1.39,
  },
  {
    id: 'pos-hist-5',
    symbol: 'XAGUSDT',
    timeframe: '1d',
    side: 'BUY',
    entryPrice: 47.5,
    currentPrice: 48.88,
    stopLoss: 46.2,
    takeProfit: 49.2,
    sizeUsd: 3000,
    unrealizedPnl: 0,
    unrealizedPnlPercent: 0,
    status: 'CLOSED',
    openTime: Date.now() - 1000 * 60 * 60 * 72,
    closeTime: Date.now() - 1000 * 60 * 60 * 14,
    closePrice: 49.2,
    closeReason: 'TP_HIT',
    realizedPnl: 107.37,
    realizedPnlPercent: 3.58,
  },
];

export function calculateBotMetrics(positions: BotPosition[]): BotMetrics {
  const closed = positions.filter((p) => p.status === 'CLOSED');
  const wins = closed.filter((p) => (p.realizedPnl || 0) > 0);
  const losses = closed.filter((p) => (p.realizedPnl || 0) <= 0);

  const totalWinDollars = wins.reduce((sum, p) => sum + (p.realizedPnl || 0), 0);
  const totalLossDollars = Math.abs(losses.reduce((sum, p) => sum + (p.realizedPnl || 0), 0));

  const netClosedPnl = closed.reduce((sum, p) => sum + (p.realizedPnl || 0), 0);
  const openPnl = positions
    .filter((p) => p.status === 'OPEN')
    .reduce((sum, p) => sum + p.unrealizedPnl, 0);

  const totalPnlUsd = netClosedPnl + openPnl;
  const totalPnlPercent = (totalPnlUsd / INITIAL_BALANCE) * 100;
  const winRate = closed.length > 0 ? (wins.length / closed.length) * 100 : 0;
  // Profit factor needs at least one losing trade. With no losses, report 0 (not available).
  const profitFactor = totalLossDollars > 0 ? totalWinDollars / totalLossDollars : 0;

  const timeframeStats: Record<Timeframe, { trades: number; winRate: number; pnlUsd: number }> = {
    '15m': { trades: 0, winRate: 0, pnlUsd: 0 },
    '1h': { trades: 0, winRate: 0, pnlUsd: 0 },
    '4h': { trades: 0, winRate: 0, pnlUsd: 0 },
    '1d': { trades: 0, winRate: 0, pnlUsd: 0 },
  };

  (['15m', '1h', '4h', '1d'] as Timeframe[]).forEach((tf) => {
    const tfPositions = closed.filter((p) => p.timeframe === tf);
    const tfWins = tfPositions.filter((p) => (p.realizedPnl || 0) > 0);
    const tfPnl = tfPositions.reduce((s, p) => s + (p.realizedPnl || 0), 0);
    timeframeStats[tf] = {
      trades: tfPositions.length,
      winRate: tfPositions.length > 0 ? Number(((tfWins.length / tfPositions.length) * 100).toFixed(1)) : 0,
      pnlUsd: Number(tfPnl.toFixed(2)),
    };
  });

  return {
    totalTrades: closed.length + positions.filter((p) => p.status === 'OPEN').length,
    winCount: wins.length,
    lossCount: losses.length,
    winRate: Number(winRate.toFixed(1)),
    totalPnlUsd: Number(totalPnlUsd.toFixed(2)),
    totalPnlPercent: Number(totalPnlPercent.toFixed(2)),
    profitFactor: Number(profitFactor.toFixed(2)),
    currentEquity: Number((INITIAL_BALANCE + totalPnlUsd).toFixed(2)),
    startingBalance: INITIAL_BALANCE,
    timeframeStats,
  };
}

/** PnL for a position closed at a given fill price (the TP or SL level, not the live price). */
function pnlAtPrice(
  pos: BotPosition,
  fillPrice: number
): { pnl: number; pnlPercent: number } {
  const direction = pos.side === 'BUY' ? 1 : -1;
  const pnlPercent = ((fillPrice - pos.entryPrice) / pos.entryPrice) * 100 * direction;
  const pnl = (pos.sizeUsd * pnlPercent) / 100;
  return {
    pnl: Number(pnl.toFixed(2)),
    pnlPercent: Number(pnlPercent.toFixed(2)),
  };
}

/**
 * Updates open positions with live prices and closes them at the TP or SL level.
 * Realized PnL uses the TP/SL fill price, not the current live price.
 */
export function processBotTick(
  positions: BotPosition[],
  prices: Record<string, number>
): { updatedPositions: BotPosition[]; triggeredEvents: string[] } {
  const triggeredEvents: string[] = [];

  const updated = positions.map((pos) => {
    if (pos.status !== 'OPEN') return pos;

    const currentPrice = prices[pos.symbol] || pos.currentPrice;
    const livePnlPercent =
      ((currentPrice - pos.entryPrice) / pos.entryPrice) * 100 * (pos.side === 'BUY' ? 1 : -1);
    const livePnl = (pos.sizeUsd * livePnlPercent) / 100;

    const isLong = pos.side === 'BUY';
    const hitTakeProfit = isLong ? currentPrice >= pos.takeProfit : currentPrice <= pos.takeProfit;
    const hitStopLoss = isLong ? currentPrice <= pos.stopLoss : currentPrice >= pos.stopLoss;

    const closeAt = (fillPrice: number, reason: 'TP_HIT' | 'SL_HIT') => {
      const { pnl, pnlPercent } = pnlAtPrice(pos, fillPrice);
      const label = reason === 'TP_HIT' ? 'Bot TP hit' : 'Bot SL hit';
      triggeredEvents.push(
        `${label}: ${pos.symbol} (${pos.timeframe}) closed at $${fillPrice}. Realized ${pnl >= 0 ? '+' : '-'}$${Math.abs(
          pnl
        ).toFixed(2)}.`
      );
      return {
        ...pos,
        currentPrice,
        status: 'CLOSED' as const,
        closePrice: fillPrice,
        closeTime: Date.now(),
        closeReason: reason,
        realizedPnl: pnl,
        realizedPnlPercent: pnlPercent,
        unrealizedPnl: 0,
        unrealizedPnlPercent: 0,
      };
    };

    if (hitTakeProfit) return closeAt(pos.takeProfit, 'TP_HIT');
    if (hitStopLoss) return closeAt(pos.stopLoss, 'SL_HIT');

    return {
      ...pos,
      currentPrice,
      unrealizedPnl: Number(livePnl.toFixed(2)),
      unrealizedPnlPercent: Number(livePnlPercent.toFixed(2)),
    };
  });

  return { updatedPositions: updated, triggeredEvents };
}
