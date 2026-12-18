import { Dialog } from '../job-controls';
import { indeedSearch } from '../job-search';

export const viewNames = {
  all: 'All Jobs', internal: 'Internal Jobs', indeed: 'Indeed Jobs',
  active: 'Active Jobs', expired: 'Expired Jobs', reported: 'Reported Jobs', applications: 'Applications',
};
export type AdminView = keyof typeof viewNames;

export function ProviderDialog({ close }: { close: () => void }) {
  return <Dialog title="Job providers and help" close={close}>
    <h3>Indeed</h3>
    <p>Import or add direct Indeed links to match companies to the live feed. Only active matches from an authorized feed appear as Hyrkode job cards. Without a feed, candidates can search Indeed directly.</p>
    <h3>Internal jobs</h3>
    <p>Internal records stay in management. Open a preview to see applications and reports.</p>
    <p>Publish or expire selected listings using Bulk Actions.</p>
    <a className="job-btn primary" target="_blank" rel="noopener noreferrer" href={indeedSearch()}>Open Indeed search ↗</a>
  </Dialog>;
}
