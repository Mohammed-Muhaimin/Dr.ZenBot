import { Stethoscope } from 'lucide-react';
import Link from 'next/link';

export function DrZenBotLogo() {
  return (
    <Link href="/" className="inline-flex items-center gap-2 focus:outline-none" aria-label="Dr.ZenBot Home">
      <Stethoscope className="h-6 w-6 text-primary shrink-0" />
      <span className="text-xl font-bold tracking-tight text-foreground">Dr.ZenBot</span>
    </Link>
  );
}
