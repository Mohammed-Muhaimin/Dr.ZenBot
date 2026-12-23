'use client';

import { useState } from 'react';
import { ExternalLink, Eye, EyeOff, KeyRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { saveApiKey } from '@/lib/api-key';
import { useToast } from '@/hooks/use-toast';

interface ApiKeyCardProps {
  onKeySaved: (key: string) => void;
}

export function ApiKeyCard({ onKeySaved }: ApiKeyCardProps) {
  const { toast } = useToast();
  const [value, setValue] = useState('');
  const [showKey, setShowKey] = useState(false);

  const handleSave = () => {
    const trimmed = value.trim();
    if (!trimmed) {
      toast({ title: 'Enter an API key', description: 'Paste your Gemini API key from Google AI Studio.', variant: 'destructive' });
      return;
    }
    saveApiKey(trimmed);
    onKeySaved(trimmed);
    setValue('');
    toast({ title: 'API key saved', description: 'Stored locally in this browser.' });
  };

  return (
    <div className="rounded-lg border bg-card p-4 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-primary shrink-0" />
          <p className="text-sm font-semibold text-foreground">Gemini API key</p>
        </div>
        <a
          href="https://aistudio.google.com/apikey"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
        >
          Get a free key
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>

      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Input
            type={showKey ? 'text' : 'password'}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="AIza..."
            className="h-10 pr-10 text-base sm:text-sm"
            aria-label="Gemini API key"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleSave();
              }
            }}
          />
          <button
            type="button"
            onClick={() => setShowKey((prev) => !prev)}
            className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-muted-foreground hover:text-foreground"
            aria-label={showKey ? 'Hide API key' : 'Show API key'}
          >
            {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        <Button
          type="button"
          onClick={handleSave}
          className="h-10 bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          Save key
        </Button>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        Stored locally in your browser. Used with Gemini 3.8 Flash.
      </p>
    </div>
  );
}
