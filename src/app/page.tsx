import Link from 'next/link';
import { ArrowRight, Activity, FileScan, HeartPulse, MapPin } from 'lucide-react';
import { DrZenBotLogo } from '@/components/DrZenBotLogo';
import { Button } from '@/components/ui/button';

const capabilities = [
  {
    icon: Activity,
    title: 'Symptom analysis',
    detail: 'Urgency screening and next steps.',
  },
  {
    icon: FileScan,
    title: 'Report extraction',
    detail: 'Images and PDFs into key findings.',
  },
  {
    icon: HeartPulse,
    title: 'Lifestyle plans',
    detail: 'Practical guidance per condition.',
  },
  {
    icon: MapPin,
    title: 'Local care',
    detail: 'Curated Mysore specialist directory.',
  },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="w-full border-b">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-6">
          <DrZenBotLogo />
          <Button asChild size="sm" variant="outline" className="h-9">
            <Link href="/assistant">Open</Link>
          </Button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-4 py-12 sm:px-6 sm:py-20">
        <div className="max-w-xl">
          <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            Dr.ZenBot
          </h1>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
            Check symptoms, extract findings from medical reports, and get structured care guidance in seconds.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button
              asChild
              size="lg"
              className="h-12 w-full bg-primary px-6 text-base font-medium text-primary-foreground hover:bg-primary/90 sm:w-auto"
            >
              <Link href="/assistant">
                Start check <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-3 border-t pt-10 sm:grid-cols-2 lg:grid-cols-4">
          {capabilities.map(({ icon: Icon, title, detail }) => (
            <div key={title} className="rounded-lg border bg-card p-4">
              <Icon className="h-4 w-4 text-primary" />
              <h2 className="mt-3 text-sm font-semibold text-foreground">{title}</h2>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{detail}</p>
            </div>
          ))}
        </div>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex max-w-4xl flex-col gap-1 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>Dr.ZenBot</span>
          <span>For informational purposes only.</span>
        </div>
      </footer>
    </div>
  );
}
