export default function TimeTravelSlider({ versions, currentIndex, onChange, isLoading }) {
  if (!versions || versions.length < 2) return null;

  const currentVersion = versions[currentIndex];

  return (
    <div className="timeline-ui">
      <div style={{ color: 'var(--text-secondary)', minWidth: 80 }}>
        HISTORY
      </div>

      <div className="timeline-track" onClick={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const percent = (e.clientX - rect.left) / rect.width;
        const targetIndex = Math.min(Math.max(Math.round(percent * (versions.length - 1)), 0), versions.length - 1);
        onChange(targetIndex);
      }}>
        <div 
          className="timeline-thumb" 
          style={{ left: `${(currentIndex / (versions.length - 1)) * 100}%` }}
        />
      </div>

      <div style={{ color: 'var(--text-secondary)', minWidth: 150, textAlign: 'right' }}>
        {isLoading ? (
          <div className="spinner" style={{ display: 'inline-block' }} />
        ) : (
          `v${versions.length - currentIndex} — ${new Date(currentVersion?.lastModified).toLocaleTimeString()}`
        )}
      </div>
    </div>
  );
}
