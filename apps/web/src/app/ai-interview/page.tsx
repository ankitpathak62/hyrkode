import { UpcomingModuleView } from '@/components/system/upcoming-module-view';

export default function AiInterviewPage() {
  return (
    <UpcomingModuleView
      title="AI Interview Simulator"
      phaseLabel="Scheduled · Phase 10"
      description="Role-specific technical & HR mock interviews powered by our non-blocking FastAPI AI service."
      capabilities={[
        'Company & role-tailored interview prompts',
        'Code explanation & complexity feedback',
        'Structured improvement rubric',
        'Provider-agnostic AI backend',
      ]}
    />
  );
}
