'use client';

type Props = {
  horizontal?: boolean;
  value: number;
  onChange: (value: number) => void;
};

export function WorkspaceSplitter({ horizontal, value, onChange }: Props) {
  const min = horizontal ? 32 : 27;
  const max = horizontal ? 80 : 67;
  const update = (v: number) => onChange(Math.min(max, Math.max(min, Math.round(v))));
  return (
    <div className="ws-splitter" role="separator" tabIndex={0}
      aria-label={horizontal ? 'Resize test panel' : 'Resize problem panel'}
      aria-orientation={horizontal ? 'horizontal' : 'vertical'}
      aria-valuemin={min} aria-valuemax={max} aria-valuenow={value}
      onPointerDown={e => {
        if (e.button === 0) e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={e => {
        if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
        const box = e.currentTarget.parentElement!.getBoundingClientRect();
        update(horizontal ? 100 * (e.clientY - box.top) / box.height : 100 * (e.clientX - box.left) / box.width);
      }}
      onDoubleClick={() => onChange(horizontal ? 62 : 46)}
      onKeyDown={e => {
        if (e.key === (horizontal ? 'ArrowUp' : 'ArrowLeft')) update(value - 2);
        else if (e.key === (horizontal ? 'ArrowDown' : 'ArrowRight')) update(value + 2);
        else return;
        e.preventDefault();
      }}
    />
  );
}
