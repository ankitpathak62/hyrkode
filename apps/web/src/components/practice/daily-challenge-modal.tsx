'use client';

import type { DailyChallengeCompletionPayload } from '@hyrkode/shared';
import { CheckCircle2, Coins, Sparkles, X } from 'lucide-react';
import Link from 'next/link';
import { useEffect } from 'react';
import './daily-challenge-modal.css';

interface DailyChallengeModalProps {
  completion: DailyChallengeCompletionPayload | null;
  walletPointsAwarded?: number;
  xpAwarded?: number;
  onClose: () => void;
}

const COIN_RIM_DEPTHS = [-4, -3, -2, -1, 0, 1, 2, 3, 4];

export function DailyChallengeModal({
  completion,
  walletPointsAwarded = 0,
  xpAwarded = 0,
  onClose,
}: DailyChallengeModalProps) {
  useEffect(() => {
    if (!completion) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [completion, onClose]);

  if (!completion) return null;

  const dayWord = completion.streakCount === 1 ? 'Day' : 'Days';

  return (
    <div
      className="potd-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="potd-modal-title"
      onClick={onClose}
    >
      <div className="potd-modal" onClick={(e) => e.stopPropagation()}>
        <div className="potd-head">
          <div className="potd-head-title" id="potd-modal-title">
            <CheckCircle2 className="potd-head-check h-5 w-5" aria-hidden="true" />
            <span>Daily Coding Challenge Completed!</span>
          </div>
          <button
            type="button"
            className="potd-close"
            onClick={onClose}
            aria-label="Close daily challenge completion dialog"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="potd-streak-wrap">
          <p className="potd-streak-label">
            Completion Streak:{' '}
            <strong>
              {completion.streakCount} {dayWord}
            </strong>
          </p>
          <p className="potd-sub">Consistency is key, see you tomorrow!</p>
        </div>

        <div className="potd-coin-stage" aria-label="Spinning reward coin animation">
          <div className="potd-coin-glow" aria-hidden="true" />
          <div className="potd-coin-3d" data-testid="potd-spinning-coin">
            {COIN_RIM_DEPTHS.map((z) => (
              <div
                key={z}
                className="potd-coin-rim"
                style={{ transform: `translateZ(${z}px)` }}
                aria-hidden="true"
              />
            ))}
            <div className="potd-coin-face potd-coin-front">
              <div className="potd-coin-emblem">&lt;/&gt;</div>
            </div>
            <div className="potd-coin-face potd-coin-back" aria-hidden="true">
              <div className="potd-coin-emblem">HK</div>
            </div>
          </div>
        </div>

        <div className="potd-rewards">
          {completion.coinsAwarded > 0 && (
            <span className="potd-reward-pill">
              <Coins className="h-3.5 w-3.5" aria-hidden="true" />+{completion.coinsAwarded}{' '}
              POTD Bonus Coins
            </span>
          )}
          {walletPointsAwarded > 0 && (
            <span className="potd-reward-pill">
              <Coins className="h-3.5 w-3.5" aria-hidden="true" />+{walletPointsAwarded}{' '}
              Solve Points
            </span>
          )}
          {xpAwarded > 0 && (
            <span className="potd-reward-pill potd-reward-pill-xp">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />+{xpAwarded} XP
            </span>
          )}
        </div>

        {completion.questionTitle ? (
          <p className="potd-question-name">Solved: {completion.questionTitle}</p>
        ) : null}

        <div className="potd-actions">
          <button type="button" className="potd-btn-secondary" onClick={onClose}>
            Continue
          </button>
          <Link href="/practice" className="potd-btn-primary">
            Back to Practice
          </Link>
        </div>
      </div>
    </div>
  );
}
