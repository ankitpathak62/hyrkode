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
    <p>Add a direct job link in Create Job or import a CSV or JSON file. Candidates complete their application on Indeed. Listings are managed here manually.</p>
    <h3>Internal jobs</h3>
    <p>Choose internal applications only for jobs your team manages. Open a preview to see applications and reports. Local samples are for preview only.</p>
    <p>Publish or expire selected listings using Bulk Actions.</p>
    <a className="job-btn primary" target="_blank" rel="noopener noreferrer" href={indeedSearch()}>Open Indeed search ↗</a>
  </Dialog>;
}
