import { useState, useCallback, useEffect } from 'react';
import Calendar from './components/Calendar';
import FlowModal, { type FlowIntensity } from './components/FlowModal';
import PredictionCard from './components/PredictionCard';
import { periodApi, type PeriodEntry, type PredictionResponse } from './services/api';
import './App.css';

interface CalendarEntry {
  id: string;
  startDate: string;
  endDate: string;
  flow: FlowIntensity;
}

function App() {
  const [entries, setEntries] = useState<CalendarEntry[]>([]);
  const [predictions, setPredictions] = useState<PredictionResponse | null>(null);
  const [pendingRange, setPendingRange] = useState<{ start: string; end: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPeriods = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await periodApi.getPeriods();
      const mapped = data.map(p => ({
        id: p.id,
        startDate: p.start_date,
        endDate: p.end_date,
        flow: (p.flow_intensity || 'medium') as FlowIntensity,
      }));
      console.log(mapped);
      setEntries(mapped);
    } catch (err) {
      setError('Failed to load periods');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchPredictions = useCallback(async () => {
    try {
      const data = await periodApi.getPredictions();
      setPredictions(data);
    } catch (err) {
      console.error('Failed to fetch predictions:', err);
    }
  }, []);

  useEffect(() => {
    fetchPeriods();
    fetchPredictions();
  }, [fetchPeriods, fetchPredictions]);

  const handleRangeSelected = useCallback((start: string, end: string) => {
    setPendingRange({ start, end });
  }, []);

  const handleSave = useCallback(async (flow: FlowIntensity) => {
    if (!pendingRange) return;
    try {
      setLoading(true);
      setError(null);
      await periodApi.logPeriod({
        start_date: pendingRange.start,
        end_date: pendingRange.end,
        flow_intensity: flow,
      });
      await fetchPeriods();
      await fetchPredictions();
      setPendingRange(null);
    } catch (err) {
      setError('Failed to save period');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [pendingRange, fetchPeriods, fetchPredictions]);

  const handleCancel = useCallback(() => {
    setPendingRange(null);
  }, []);

  // Summary stats
  const totalLogs = entries.length;
  const lastEntry = entries.length > 0
    ? [...entries].sort((a, b) => b.startDate.localeCompare(a.startDate))[0]
    : null;

  const formatShort = (ymd: string) => {
    const [y, m, d] = ymd.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="app">
      {loading && <div className="loading-overlay">Loading...</div>}
      {error && <div className="error-banner">{error}</div>}
      {/* Background blobs */}
      <div className="bg-blob bg-blob-1" />
      <div className="bg-blob bg-blob-2" />

      {/* Header */}
      <header className="app-header">
        <div className="app-logo">
          <span className="app-logo-icon">🌸</span>
          <span className="app-logo-text">Nyra</span>
        </div>
        <p className="app-tagline">Your cycle, understood.</p>
      </header>

      {/* Main content */}
      <main className="app-main">
       

        {/* Calendar + Prediction side-by-side on desktop */}
        <div className="cal-layout">
          <div className="cal-layout__calendar">
            {/* Section heading */}
            <div className="section-heading">
              <h2>Period Calendar</h2>
              <p>Select a date range to log your period</p>
            </div>
            <Calendar
              entries={entries}
              onRangeSelected={handleRangeSelected}
              ovulationStart={predictions?.ovulation_start}
              ovulationEnd={predictions?.ovulation_end}
              nextPeriodStart={predictions?.next_period_start}
              nextPeriodEnd={predictions?.next_period_end}
            />
          </div>

          {predictions && (
            <div className="cal-layout__prediction">
              <PredictionCard prediction={predictions} />
            </div>
          )}
        </div>

        {/* Legend */}
        <div className="legend">
          <span className="legend-title">Legend</span>
          <div className="legend-items">
            {[
              { flow: 'spotting',    label: 'Spotting',        color: '#ce93d8' },
              { flow: 'light',      label: 'Light',           color: '#f48fb1' },
              { flow: 'medium',     label: 'Medium',          color: '#e8517a' },
              { flow: 'heavy',      label: 'Heavy',           color: '#c2185b' },
              { flow: 'ovulation',  label: 'Ovulation',       color: '#9575cd' },
              { flow: 'next-period',label: 'Next Period (est)', color: '#e8517a', dashed: true },
            ].map(({ flow, label, color, dashed }) => (
              <div key={flow} className="legend-item">
                <span
                  className="legend-dot"
                  style={{
                    background: color,
                    opacity: dashed ? 0.6 : 1,
                    outline: dashed ? `1.5px dashed ${color}` : undefined,
                    outlineOffset: '1px',
                  }}
                />
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>
        {/* Stats row */}
        <div className="stats-row">
          <div className="stat-card">
            <span className="stat-value">{totalLogs}</span>
            <span className="stat-label">Periods Logged</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">
              {lastEntry ? formatShort(lastEntry.startDate) : '—'}
            </span>
            <span className="stat-label">Last Period</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">
              {lastEntry
                ? lastEntry.flow.charAt(0).toUpperCase() + lastEntry.flow.slice(1)
                : '—'}
            </span>
            <span className="stat-label">Last Flow</span>
          </div>
        </div>
        {/* Logged entries list */}
        {entries.length > 0 && (
          <div className="entries-list">
            <h3 className="entries-title">Your Logs</h3>
            {[...entries]
              .sort((a, b) => b.startDate.localeCompare(a.startDate))
              .map(e => (
                <div key={e.id} className={`entry-card entry-card--${e.flow}`}>
                  <div className="entry-dates">
                    <span>{formatShort(e.startDate)}</span>
                    {e.startDate !== e.endDate && (
                      <>
                        <span className="entry-arrow">→</span>
                        <span>{formatShort(e.endDate)}</span>
                      </>
                    )}
                  </div>
                  <span className={`entry-badge entry-badge--${e.flow}`}>
                    {e.flow.charAt(0).toUpperCase() + e.flow.slice(1)}
                  </span>
                </div>
              ))}
          </div>
        )}
      </main>

      {/* Flow modal */}
      {pendingRange && (
        <FlowModal
          startDate={pendingRange.start}
          endDate={pendingRange.end}
          onSave={handleSave}
          onCancel={handleCancel}
        />
      )}
    </div>
  );
}

export default App;
