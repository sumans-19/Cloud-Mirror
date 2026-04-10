import { useState } from 'react';

/**
 * ShadowMode — Modal for joining a cloud session, styled with Tailwind.
 */
export default function ShadowMode({ isOpen, onClose, onJoin, isJoining }) {
  const [bucket, setBucket] = useState('');

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[10000]"
      style={{ animation: 'fadeIn 0.2s ease' }}
      onClick={onClose}
    >
      <div
        className="bg-vsc-sidebar border border-vsc-border rounded-lg p-7 w-[420px] max-w-[90vw] shadow-[0_20px_60px_rgba(0,0,0,0.6)]"
        onClick={e => e.stopPropagation()}
      >
        <h2 className="text-base font-bold text-white mb-3">Join Cloud Session</h2>
        <p className="text-vsc-text-dim text-[13px] mb-5 leading-relaxed">
          Synchronize your local environment with a shared S3 bucket instantly.
        </p>

        <input
          type="text"
          placeholder="Enter S3 Bucket Name..."
          value={bucket}
          onChange={(e) => setBucket(e.target.value)}
          autoFocus
          className="w-full px-3 py-2 bg-vsc-bg border border-vsc-input-border text-white rounded text-[13px] mb-5
                     outline-none focus:border-vsc-accent transition-colors"
        />

        <div className="flex justify-end gap-2.5">
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-vsc-topbar text-white text-xs font-semibold rounded cursor-pointer
                       hover:bg-[#4a4a4a] transition-colors border-none"
          >
            Cancel
          </button>
          <button
            onClick={() => onJoin(bucket)}
            disabled={!bucket || isJoining}
            className="px-4 py-1.5 bg-vsc-accent text-white text-xs font-semibold rounded cursor-pointer
                       hover:bg-vsc-accent-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors border-none
                       flex items-center gap-2"
          >
            {isJoining ? <div className="spinner" style={{ width: 12, height: 12 }} /> : 'Connect Session'}
          </button>
        </div>
      </div>
    </div>
  );
}
