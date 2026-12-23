'use client';

import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { Trash2 } from 'lucide-react';
import {
  clearLocalHistory,
  deleteLocalHistoryEntry,
  getLocalHistory,
  type LocalHistoryEntry,
} from '@/lib/local-history';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { ProgressVisualization } from '@/components/ProgressVisualization';

const urgencyLabels: Record<LocalHistoryEntry['urgencyLevel'], string> = {
  self_care: 'Self care',
  schedule_visit: 'Schedule visit',
  urgent: 'Urgent care',
};

interface PastAnalysesDisplayProps {
  refreshSignal: number;
}

export function PastAnalysesDisplay({ refreshSignal }: PastAnalysesDisplayProps) {
  const [history, setHistory] = useState<LocalHistoryEntry[]>([]);

  useEffect(() => {
    setHistory(getLocalHistory());
  }, [refreshSignal]);

  const handleDelete = (id: string) => {
    deleteLocalHistoryEntry(id);
    setHistory(getLocalHistory());
  };

  const handleClearAll = () => {
    clearLocalHistory();
    setHistory([]);
  };

  if (history.length === 0) {
    return (
      <Card className="border shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg font-semibold">Saved checks</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Completed symptom checks are stored locally on this device.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <ProgressVisualization entries={history} />

      <Card className="border shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
          <CardTitle className="text-lg font-semibold">Saved checks ({history.length})</CardTitle>
          <Button variant="ghost" size="sm" onClick={handleClearAll} className="h-8 text-xs text-destructive hover:text-destructive">
            <Trash2 className="mr-1.5 h-3.5 w-3.5" /> Clear all
          </Button>
        </CardHeader>
        <CardContent>
          <Accordion type="single" collapsible className="w-full space-y-2">
            {history.map((entry) => (
              <AccordionItem
                value={entry.id}
                key={entry.id}
                className="rounded-lg border bg-background px-4"
              >
                <AccordionTrigger className="hover:no-underline py-3.5">
                  <div className="flex w-full items-center justify-between gap-3 pr-2 text-left">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground">
                        {format(new Date(entry.createdAt), 'MMM d, yyyy')}
                      </p>
                      <p className="truncate text-xs text-muted-foreground max-w-[200px] sm:max-w-md">
                        {entry.symptoms}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs font-medium text-primary">
                      {urgencyLabels[entry.urgencyLevel] ?? 'Reviewed'}
                    </span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="space-y-4 pb-4 pt-1 text-sm">
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground">Symptoms</p>
                    <p className="mt-1 text-foreground">{entry.symptoms}</p>
                  </div>

                  {(entry.severity || entry.duration) && (
                    <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                      {entry.severity ? <span>Severity: {entry.severity}/10</span> : null}
                      {entry.duration ? <span>Duration: {entry.duration}</span> : null}
                    </div>
                  )}

                  {entry.potentialConditions.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground">Potential causes</p>
                      <ul className="mt-1 list-disc space-y-1 pl-4 text-foreground">
                        {entry.potentialConditions.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {entry.recommendations.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground">Next steps</p>
                      <ul className="mt-1 list-disc space-y-1 pl-4 text-foreground">
                        {entry.recommendations.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="flex justify-end pt-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(entry.id)}
                      className="h-8 text-xs text-destructive hover:text-destructive"
                    >
                      <Trash2 className="mr-1.5 h-3.5 w-3.5" /> Remove
                    </Button>
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>
    </div>
  );
}
