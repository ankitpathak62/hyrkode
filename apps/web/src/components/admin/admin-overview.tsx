import {
  AlertTriangle, BadgeCheck, Banknote, BookOpen, Building2, ChartNoAxesColumn, CheckCheck,
  CircleCheck, Clock, Coins, FileEdit, FileQuestion, FolderTree, Gift, History, Layers,
  ListChecks, Search, Shield, Tag, Trophy, Users, Wallet, X,
} from 'lucide-react';
import Link from 'next/link';

const icons = {
  AlertTriangle, BadgeCheck, Banknote, BookOpen, Building2, ChartNoAxesColumn, CheckCheck,
  CircleCheck, Clock, Coins, FileEdit, FileQuestion, FolderTree, Gift, History, Layers,
  ListChecks, Shield, Tag, Trophy, Users, Wallet,
};

type Metric = [string, number | undefined, keyof typeof icons, string?];

export function AdminOverview({ items, ready = true }: { items: Metric[]; ready?: boolean }) {
  return <section className="pf-overview-stats" aria-label="Overview">
    {items.map(([label, value, icon, href]) => {
      const Icon = icons[icon];
      const body = <>
        <div>{label}<strong>{ready && value !== undefined ? value.toLocaleString('en-IN') : '—'}</strong></div>
        <span><Icon size={21} aria-hidden="true" /></span>
      </>;
      return href ? <Link href={href} key={label}>{body}</Link> : <div key={label}>{body}</div>;
    })}
  </section>;
}

export function AdminFilter({ label, value, change, count }: {
  label: string; value: string; change: (value: string) => void; count: number;
}) {
  return <div className="pf-list-tools">
    <h2>{label} <small>{count}</small></h2>
    <label>
      <Search size={16} />
      <input aria-label={'Search ' + label} value={value} onChange={e => change(e.target.value)}
        placeholder={'Search ' + label.toLowerCase()} />
      {value && <button onClick={() => change('')} aria-label="Clear search"><X size={16} /></button>}
    </label>
  </div>;
}

export function AdminMessage({ error, loading, retry, empty }: {
  error: boolean; loading: boolean; retry: () => void; empty?: string;
}) {
  return <div className="pf-info" role={error ? 'alert' : 'status'}>
    {error ? <><AlertTriangle size={20} />Couldn’t load this section.
      <button className="pf-action" onClick={retry}>Try again</button></> :
      loading ? 'Loading…' : empty ?? 'No matches. Try a different search.'}
  </div>;
}
