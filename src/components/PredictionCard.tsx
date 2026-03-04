import type { PredictionResponse } from '../services/api';
import './PredictionCard.css';

interface PredictionCardProps {
  prediction: PredictionResponse;
}

function formatDate(ymd: string): string {
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

function daysFromNow(ymd: string): number {
  const [y, m, d] = ymd.split('-').map(Number);
  const target = new Date(y, m - 1, d).getTime();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.ceil((target - today.getTime()) / (1000 * 60 * 60 * 24));
}

export default function PredictionCard({ prediction }: PredictionCardProps) {
  const {
    next_period_start,
    next_period_end,
    ovulation_start,
    ovulation_end,
    confidence,
    cycle_length_avg,
    period_length_avg,
  } = prediction;

  const daysUntilPeriod = daysFromNow(next_period_start);
  const daysUntilOvulation = daysFromNow(ovulation_start);
  const confidencePct = Math.round(confidence);

  return (
    <div className="prediction-card">
      <div className="prediction-card__header">
        <span className="prediction-card__icon">🔮</span>
        <h3 className="prediction-card__title">Cycle Predictions</h3>
        <span
          className="prediction-card__confidence"
          title={`Based on your period history`}
        >
          {confidencePct}% confidence
        </span>
      </div>

      <div className="prediction-card__grid">
        {/* Next Period */}
        <div className="prediction-item prediction-item--period">
          <div className="prediction-item__icon">🩸</div>
          <div className="prediction-item__body">
            <span className="prediction-item__label">Next Period</span>
            <span className="prediction-item__dates">
              {formatDate(next_period_start)} → {formatDate(next_period_end)}
            </span>
            <span className="prediction-item__countdown">
              {daysUntilPeriod > 0
                ? `in ${daysUntilPeriod} day${daysUntilPeriod !== 1 ? 's' : ''}`
                : daysUntilPeriod === 0
                ? 'today'
                : `${Math.abs(daysUntilPeriod)} day${Math.abs(daysUntilPeriod) !== 1 ? 's' : ''} ago`}
            </span>
          </div>
        </div>

        {/* Ovulation Window */}
        <div className="prediction-item prediction-item--ovulation">
          <div className="prediction-item__icon">🌕</div>
          <div className="prediction-item__body">
            <span className="prediction-item__label">Ovulation Window</span>
            <span className="prediction-item__dates">
              {formatDate(ovulation_start)} → {formatDate(ovulation_end)}
            </span>
            <span className="prediction-item__countdown">
              {daysUntilOvulation > 0
                ? `in ${daysUntilOvulation} day${daysUntilOvulation !== 1 ? 's' : ''}`
                : daysUntilOvulation === 0
                ? 'starting today'
                : 'passed'}
            </span>
          </div>
        </div>
      </div>

      {/* Stats row */}
      <div className="prediction-card__stats">
        <div className="prediction-stat">
          <span className="prediction-stat__value">{Math.round(cycle_length_avg)}</span>
          <span className="prediction-stat__label">Avg cycle (days)</span>
        </div>
        <div className="prediction-stat__divider" />
        <div className="prediction-stat">
          <span className="prediction-stat__value">{Math.round(period_length_avg)}</span>
          <span className="prediction-stat__label">Avg period (days)</span>
        </div>
        <div className="prediction-stat__divider" />
        <div className="prediction-stat">
          <div className="prediction-stat__bar-wrap">
            <div
              className="prediction-stat__bar"
              style={{ width: `${confidencePct}%` }}
            />
          </div>
          <span className="prediction-stat__label">Confidence</span>
        </div>
      </div>
    </div>
  );
}
