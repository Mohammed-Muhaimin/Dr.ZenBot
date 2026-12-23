import { AlertCircle } from 'lucide-react';

export function Disclaimer() {
  return (
    <div className="mb-5 flex items-start gap-2.5 rounded-md border border-border bg-accent/40 px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground">
      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
      <p>
        For informational purposes only. Dr.ZenBot does not replace professional medical advice, diagnosis, or treatment.
      </p>
    </div>
  );
}
