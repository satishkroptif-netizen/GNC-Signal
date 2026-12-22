export interface FearAndGreedData {
  value: number;
  classification: string;
  timestamp: string;
  /** True when the live fetch failed and the value is an offline fallback. */
  isFallback?: boolean;
}

export async function fetchFearAndGreed(): Promise<FearAndGreedData> {
  try {
    const res = await fetch('https://api.alternative.me/fng/?limit=1');
    if (!res.ok) throw new Error('Failed to fetch Fear and Greed');
    const data = await res.json();
    if (data && data.data && data.data.length > 0) {
      return {
        value: parseInt(data.data[0].value, 10),
        classification: data.data[0].value_classification,
        timestamp: data.data[0].timestamp
      };
    }
  } catch (e) {
    console.warn('Fear & Greed API network fallback active');
  }
  return {
    value: 68,
    classification: 'Greed',
    timestamp: String(Math.floor(Date.now() / 1000)),
    isFallback: true,
  };
}
