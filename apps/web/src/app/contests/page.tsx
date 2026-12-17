import { UpcomingModuleView } from '@/components/system/upcoming-module-view';

export default function ContestsPage() {
  return (
    <UpcomingModuleView
      title="Coding Contests"
      phaseLabel="Scheduled · Phase 8"
      description="Weekly and company-themed competitive programming contests with timed scoreboards and coin rewards."
      capabilities={[
        'Scheduled & live contest arenas',
        'Penalty-aware competitive ranking',
        'Editorial solutions post-contest',
        'Verified participation rewards',
      ]}
    />
  );
}
