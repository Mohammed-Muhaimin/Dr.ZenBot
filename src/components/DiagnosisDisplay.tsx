'use client';

import type { SymptomAnalyzerOutput, UrgencyLevel } from '@/ai/types/symptom-analyzer.types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle, ArrowRight, CheckCircle2, Clock } from 'lucide-react';

interface DiagnosisDisplayProps {
  analysis: SymptomAnalyzerOutput;
  onGetDiagnosis: () => Promise<void>;
  isLoading: boolean;
  showNextAction?: boolean;
}

const urgencyMeta: Record<
  UrgencyLevel,
  { label: string; className: string; icon: typeof CheckCircle2 }
> = {
  self_care: {
    label: 'Self care',
    className: 'border-secondary bg-secondary/40 text-secondary-foreground',
    icon: CheckCircle2,
  },
  schedule_visit: {
    label: 'Schedule a visit',
    className: 'border-primary/40 bg-accent/60 text-foreground',
    icon: Clock,
  },
  urgent: {
    label: 'Seek urgent care',
    className: 'border-destructive/50 bg-destructive/10 text-destructive',
    icon: AlertTriangle,
  },
};

export function DiagnosisDisplay({
  analysis,
  onGetDiagnosis,
  isLoading,
  showNextAction = true,
}: DiagnosisDisplayProps) {
  const urgency = urgencyMeta[analysis.urgencyLevel] ?? urgencyMeta.schedule_visit;
  const UrgencyIcon = urgency.icon;

  return (
    <Card className="w-full border shadow-sm">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-semibold">Initial analysis</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className={`flex items-start gap-3 rounded-lg border p-3.5 ${urgency.className}`}>
          <UrgencyIcon className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="text-sm font-semibold">{urgency.label}</p>
            <p className="mt-0.5 text-sm opacity-90">{analysis.urgencySummary}</p>
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-foreground">Potential causes</h3>
          {analysis.potentialConditions.length > 0 ? (
            <ul className="space-y-2">
              {analysis.potentialConditions.map((condition, index) => (
                <li
                  key={index}
                  className="rounded-md border bg-background px-3.5 py-2.5 text-sm leading-relaxed text-foreground"
                >
                  {condition}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">No specific causes identified.</p>
          )}
        </div>

        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-foreground">Recommended next steps</h3>
          {analysis.recommendations.length > 0 ? (
            <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-muted-foreground">
              {analysis.recommendations.map((rec, index) => (
                <li key={index}>{rec}</li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">Consider consulting a healthcare professional.</p>
          )}
        </div>
      </CardContent>
      {showNextAction && (
        <CardFooter className="pt-2">
          <Button
            onClick={onGetDiagnosis}
            disabled={isLoading}
            className="h-11 w-full bg-primary text-sm font-medium text-primary-foreground hover:bg-primary/90 sm:w-auto sm:px-6"
          >
            {isLoading ? 'Loading diagnoses...' : 'View possible diagnoses'}
            {!isLoading && <ArrowRight className="ml-2 h-4 w-4" />}
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
