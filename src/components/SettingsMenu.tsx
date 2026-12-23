'use client';

import { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';
import { ExternalLink, Eye, EyeOff, KeyRound, Monitor, Moon, Settings, Sun, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { clearLocalHistory } from '@/lib/local-history';
import { clearSavedApiKey, getSavedApiKey, saveApiKey } from '@/lib/api-key';
import { useToast } from '@/hooks/use-toast';

interface SettingsMenuProps {
  onHistoryCleared?: () => void;
  onApiKeyChange?: (key: string) => void;
}

export function SettingsMenu({ onHistoryCleared, onApiKeyChange }: SettingsMenuProps) {
  const { toast } = useToast();
  const { theme, setTheme, systemTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [isClearDialogOpen, setIsClearDialogOpen] = useState(false);
  const [isKeyDialogOpen, setIsKeyDialogOpen] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [hasSavedKey, setHasSavedKey] = useState(false);

  useEffect(() => {
    setMounted(true);
    setHasSavedKey(Boolean(getSavedApiKey()));
  }, []);

  const openKeyDialog = () => {
    const existing = getSavedApiKey();
    setApiKeyInput(existing);
    setHasSavedKey(Boolean(existing));
    setShowKey(false);
    setIsKeyDialogOpen(true);
  };

  const handleSaveKey = () => {
    const trimmed = apiKeyInput.trim();
    saveApiKey(trimmed);
    setHasSavedKey(Boolean(trimmed));
    onApiKeyChange?.(trimmed);
    setIsKeyDialogOpen(false);
    toast({
      title: trimmed ? 'API key updated' : 'API key removed',
      description: trimmed
        ? 'Your Gemini API key is saved locally.'
        : 'Cleared from this browser.',
    });
  };

  const handleRemoveKey = () => {
    clearSavedApiKey();
    setApiKeyInput('');
    setHasSavedKey(false);
    onApiKeyChange?.('');
    setIsKeyDialogOpen(false);
    toast({ title: 'API key removed', description: 'Cleared from this browser.' });
  };

  const currentTheme = theme === 'system' ? systemTheme : theme;
  const themeLabel = theme ? `${theme.charAt(0).toUpperCase()}${theme.slice(1)}` : 'System';

  const handleClearHistory = () => {
    clearLocalHistory();
    setIsClearDialogOpen(false);
    toast({ title: 'History cleared', description: 'Local symptom checks have been removed.' });
    onHistoryCleared?.();
  };

  if (!mounted) {
    return (
      <Button variant="ghost" size="icon" disabled className="h-9 w-9">
        <Settings className="h-4 w-4" />
      </Button>
    );
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="h-9 w-9" aria-label="Open settings">
            <Settings className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel className="text-xs">Preferences</DropdownMenuLabel>
          <DropdownMenuItem onSelect={openKeyDialog}>
            <KeyRound className="mr-2 h-4 w-4" />
            <span>{hasSavedKey ? 'Update Gemini API key' : 'Add Gemini API key'}</span>
          </DropdownMenuItem>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              {currentTheme === 'dark' ? (
                <Moon className="mr-2 h-4 w-4" />
              ) : (
                <Sun className="mr-2 h-4 w-4" />
              )}
              <span>Theme: {themeLabel}</span>
            </DropdownMenuSubTrigger>
            <DropdownMenuPortal>
              <DropdownMenuSubContent>
                <DropdownMenuRadioGroup value={theme} onValueChange={setTheme}>
                  <DropdownMenuRadioItem value="light">
                    <Sun className="mr-2 h-4 w-4" /> Light
                  </DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="dark">
                    <Moon className="mr-2 h-4 w-4" /> Dark
                  </DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="system">
                    <Monitor className="mr-2 h-4 w-4" /> System
                  </DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </DropdownMenuSubContent>
            </DropdownMenuPortal>
          </DropdownMenuSub>

          <DropdownMenuSeparator />
          <DropdownMenuItem
            onSelect={() => setIsClearDialogOpen(true)}
            className="text-destructive focus:bg-destructive/10 focus:text-destructive"
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Clear local history
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={isKeyDialogOpen} onOpenChange={setIsKeyDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Gemini API key</DialogTitle>
            <DialogDescription>
              Stored only in this browser and sent with your requests to Gemini 3.8 Flash.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="relative">
              <Input
                type={showKey ? 'text' : 'password'}
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                placeholder="AIza..."
                className="h-10 pr-10 text-base sm:text-sm"
                aria-label="Gemini API key"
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
            <a
              href="https://aistudio.google.com/apikey"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              Get a free key from Google AI Studio
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
          <DialogFooter className="flex-row justify-between gap-2 sm:justify-between">
            {hasSavedKey ? (
              <Button type="button" variant="ghost" onClick={handleRemoveKey} className="text-destructive hover:text-destructive">
                Remove
              </Button>
            ) : (
              <div />
            )}
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={() => setIsKeyDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="button" onClick={handleSaveKey} className="bg-primary text-primary-foreground hover:bg-primary/90">
                Save
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={isClearDialogOpen} onOpenChange={setIsClearDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Clear local history?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes all saved symptom checks from this device.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleClearHistory}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Clear
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
