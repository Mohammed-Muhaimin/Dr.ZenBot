'use client';

import type { SuggestDiagnosisOutput } from '@/ai/types/diagnosis-suggestion.types';
import type { LifestyleAdjustmentsOutput } from '@/ai/types/lifestyle-adjustments.types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Activity, AlertCircle } from 'lucide-react';

interface LifestyleAdjustmentsDisplayProps {
  diagnosisSuggestion: SuggestDiagnosisOutput;
  lifestyleAdjustments: LifestyleAdjustmentsOutput | null;
  selectedDiagnosis: string | null;
  onSelectDiagnosis: (diagnosis: string) => void;
  onGetLifestyleAdjustments: (diagnosis: string) => Promise<void>;
  isLoadingLifestyle: boolean;
}

export function LifestyleAdjustmentsDisplay({
  diagnosisSuggestion,
  lifestyleAdjustments,
  selectedDiagnosis,
  onSelectDiagnosis,
  onGetLifestyleAdjustments,
  isLoadingLifestyle,
}: LifestyleAdjustmentsDisplayProps) {
  const activeDiagnosis =
    selectedDiagnosis || diagnosisSuggestion.diagnoses[0]?.name || 'General wellness';

  return (
    <Card className="w-full border shadow-sm">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-semibold">Possible diagnoses</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2.5">
          {diagnosisSuggestion.diagnoses.length > 0 ? (
            diagnosisSuggestion.diagnoses.map((item) => {
              const pct = Math.max(0, Math.min(100, Math.round((item.confidence || 0) * 100)));
              const isSelected = activeDiagnosis === item.name;
              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => onSelectDiagnosis(item.name)}
                  className={`w-full rounded-lg border p-3.5 text-left transition-colors ${
                    isSelected
                      ? 'border-primary bg-accent/50'
                      : 'border-border bg-background hover:bg-muted/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold text-foreground">{item.name}</span>
                    <span className="text-xs font-semibold tabular-nums text-primary">{pct}%</span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                    {item.explanation}
                  </p>
                </button>
              );
            })
          ) : (
            <p className="text-sm text-muted-foreground">No specific diagnoses suggested.</p>
          )}
        </div>

        {diagnosisSuggestion.reasoning && (
          <div className="space-y-1.5 border-t pt-4">
            <h3 className="text-sm font-semibold text-foreground">Reasoning</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {diagnosisSuggestion.reasoning}
            </p>
          </div>
        )}

        {lifestyleAdjustments && !isLoadingLifestyle && (
          <div className="space-y-4 border-t pt-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-foreground">
                Lifestyle plan for {activeDiagnosis}
              </h3>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {lifestyleAdjustments.categories.map((group) => (
                <div key={group.category} className="rounded-lg border bg-background p-3.5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                    {group.category}
                  </p>
                  <ul className="mt-2 list-disc space-y-1.5 pl-4 text-sm text-foreground">
                    {group.items.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            {lifestyleAdjustments.whenToSeeDoctor && (
              <div className="flex items-start gap-2.5 rounded-md border bg-muted/40 p-3 text-xs leading-relaxed text-muted-foreground">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                <p>{lifestyleAdjustments.whenToSeeDoctor}</p>
              </div>
            )}
          </div>
        )}
      </CardContent>

      {diagnosisSuggestion.diagnoses.length > 0 && (
        <CardFooter className="pt-2">
          <Button
            onClick={() => onGetLifestyleAdjustments(activeDiagnosis)}
            disabled={isLoadingLifestyle}
            variant={lifestyleAdjustments ? 'outline' : 'default'}
            className={`h-11 w-full text-sm font-medium sm:w-auto sm:px-6 ${
              lifestyleAdjustments
                ? ''
                : 'bg-primary text-primary-foreground hover:bg-primary/90'
            }`}
          >
            <Activity className="mr-2 h-4 w-4" />
            {isLoadingLifestyle
              ? 'Generating plan...'
              : `Lifestyle plan for ${activeDiagnosis}`}
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
