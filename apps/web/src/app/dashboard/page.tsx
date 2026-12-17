import { AppShell } from '@/components/layout/app-shell';
import { DashboardExperience } from '@/components/dashboard/dashboard-experience';

export default function DashboardPage() {
  return (
    <AppShell
      requireAuth
      title="Learner Workspace"
      subtitle="100% Free Placement Preparation Hub"
    >
      <DashboardExperience />
    </AppShell>
  );
}
