const API_BASE_URL = 'http://localhost:8000';

export interface PeriodEntry {
  id: string;
  start_date: string;
  end_date: string;
  flow_intensity?: 'spotting' | 'light' | 'medium' | 'heavy';
}

export interface PredictionResponse {
  next_period_start: string;
  next_period_end: string;
  ovulation_start: string;
  ovulation_end: string;
  confidence: number;
  cycle_length_avg: number;
  period_length_avg: number;
}

export const periodApi = {
  async logPeriod(data: {
    start_date: string;
    end_date: string;
    flow_intensity?: 'spotting' | 'light' | 'medium' | 'heavy';
  }): Promise<PeriodEntry> {
    const response = await fetch(`${API_BASE_URL}/periods`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to log period');
    return response.json();
  },

  async getPredictions(): Promise<PredictionResponse> {
    const response = await fetch(`${API_BASE_URL}/predictions`);
    if (!response.ok) throw new Error('Failed to fetch predictions');
    return response.json();
  },

  async getPeriods(): Promise<PeriodEntry[]> {
    const response = await fetch(`${API_BASE_URL}/periods`);
    if (!response.ok) throw new Error('Failed to fetch periods');
    return response.json();
  },
};
