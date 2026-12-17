import {
  BarChart3,
  BrainCircuit,
  Cloud,
  Code2,
  Database,
  Gamepad2,
  Infinity as InfinityIcon,
  Layers,
  Monitor,
  Server,
  ShieldCheck,
} from 'lucide-react';

export function RoleIcon({
  iconName,
  accentColor,
}: {
  iconName: string | null;
  accentColor: string | null;
}) {
  const color = accentColor ?? '#2563eb';
  const props = { className: 'h-5 w-5', style: { color }, 'aria-hidden': true as const };

  switch (iconName) {
    case 'Layers':
      return <Layers {...props} />;
    case 'Monitor':
      return <Monitor {...props} />;
    case 'Server':
      return <Server {...props} />;
    case 'BarChart3':
      return <BarChart3 {...props} />;
    case 'Database':
      return <Database {...props} />;
    case 'Gamepad2':
      return <Gamepad2 {...props} />;
    case 'BrainCircuit':
      return <BrainCircuit {...props} />;
    case 'Infinity':
      return <InfinityIcon {...props} />;
    case 'Cloud':
      return <Cloud {...props} />;
    case 'ShieldCheck':
      return <ShieldCheck {...props} />;
    default:
      return <Code2 {...props} />;
  }
}
