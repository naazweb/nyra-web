import './FlowModal.css';

export type FlowIntensity = 'spotting' | 'light' | 'medium' | 'heavy';

interface FlowModalProps {
  startDate: string;
  endDate: string;
  onSave: (flow: FlowIntensity) => void;
  onCancel: () => void;
}

const FLOW_OPTIONS: { value: FlowIntensity; label: string; emoji: string; desc: string }[] = [
  { value: 'spotting', label: 'Spotting', emoji: '🩸', desc: 'Very light, just a few drops' },
  { value: 'light',    label: 'Light',    emoji: '💧', desc: 'Lighter than usual, 1 pad/day' },
  { value: 'medium',   label: 'Medium',   emoji: '🌊', desc: 'Normal flow, 2–4 pads/day' },
  { value: 'heavy',    label: 'Heavy',    emoji: '🌧️', desc: 'Heavier flow, 5+ pads/day' },
];

function formatDate(ymd: string) {
  const [y, m, d] = ymd.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

function nightsBetween(start: string, end: string) {
  const s = new Date(start);
  const e = new Date(end);
  const diff = Math.round((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  return diff;
}

export default function FlowModal({ startDate, endDate, onSave, onCancel }: FlowModalProps) {
  const days = nightsBetween(startDate, endDate);

  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) onCancel();
  };

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="modal-card" role="dialog" aria-modal="true" aria-label="Log period">
        {/* Close */}
        <button className="modal-close" onClick={onCancel} aria-label="Close">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>

        {/* Icon */}
        <div className="modal-icon">🌸</div>

        {/* Title */}
        <h2 className="modal-title">Log Your Period</h2>

        {/* Date range */}
        <div className="modal-date-range">
          <div className="modal-date">
            <span className="modal-date-label">Start</span>
            <span className="modal-date-value">{formatDate(startDate)}</span>
          </div>
          <div className="modal-date-arrow">→</div>
          <div className="modal-date">
            <span className="modal-date-label">End</span>
            <span className="modal-date-value">{formatDate(endDate)}</span>
          </div>
        </div>
        <p className="modal-duration">{days} day{days !== 1 ? 's' : ''}</p>

        {/* Flow question */}
        <p className="modal-flow-question">How was the flow intensity?</p>

        {/* Flow options */}
        <div className="modal-flow-options">
          {FLOW_OPTIONS.map(opt => (
            <button
              key={opt.value}
              className={`flow-option flow-option--${opt.value}`}
              onClick={() => onSave(opt.value)}
              aria-label={`${opt.label}: ${opt.desc}`}
            >
              <span className="flow-emoji">{opt.emoji}</span>
              <div className="flow-info">
                <span className="flow-label">{opt.label}</span>
                <span className="flow-desc">{opt.desc}</span>
              </div>
              <svg className="flow-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <polyline points="9 18 15 12 9 6"/>
              </svg>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
