'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  AlertCircle,
  Copy,
  History,
  RefreshCw,
  Search,
  Share2,
} from 'lucide-react';
import { DrZenBotLogo } from '@/components/DrZenBotLogo';
import { SymptomAnalyzerForm } from '@/components/SymptomAnalyzerForm';
import { DiagnosisDisplay } from '@/components/DiagnosisDisplay';
import { LifestyleAdjustmentsDisplay } from '@/components/LifestyleAdjustmentsDisplay';
import { DoctorRecommendationsDisplay } from '@/components/DoctorRecommendationsDisplay';
import { PastAnalysesDisplay } from '@/components/PastAnalysesDisplay';
import { LoadingSkeleton } from '@/components/LoadingSkeleton';
import { Disclaimer } from '@/components/Disclaimer';
import { SettingsMenu } from '@/components/SettingsMenu';
import { ApiKeyCard } from '@/components/ApiKeyCard';
import { getSavedApiKey } from '@/lib/api-key';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { attachDiagnosesToEntry, saveLocalHistoryEntry } from '@/lib/local-history';
import {
  handleAnalyzeSymptoms,
  handleGetLifestyleAdjustments,
  handleRecommendDoctors,
  handleSuggestDiagnosis,
} from '@/lib/actions';
import type { SymptomAnalyzerInput, SymptomAnalyzerOutput } from '@/ai/types/symptom-analyzer.types';
import type { SuggestDiagnosisOutput } from '@/ai/types/diagnosis-suggestion.types';
import type { LifestyleAdjustmentsOutput } from '@/ai/types/lifestyle-adjustments.types';
import type { RecommendDoctorsOutput } from '@/ai/types/recommend-doctors.types';

const STEPS = ['Symptoms', 'Analysis', 'Diagnoses', 'Care'] as const;

export default function AssistantPage() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<'check' | 'progress'>('check');
  const [stepIndex, setStepIndex] = useState<number>(0);

  const [symptomInput, setSymptomInput] = useState<SymptomAnalyzerInput | null>(null);
  const [savedEntryId, setSavedEntryId] = useState<string | null>(null);
  const [symptomAnalysisResult, setSymptomAnalysisResult] = useState<SymptomAnalyzerOutput | null>(null);
  const [diagnosisSuggestionResult, setDiagnosisSuggestionResult] = useState<SuggestDiagnosisOutput | null>(null);
  const [selectedDiagnosis, setSelectedDiagnosis] = useState<string | null>(null);
  const [lifestyleAdjustmentsResult, setLifestyleAdjustmentsResult] = useState<LifestyleAdjustmentsOutput | null>(null);
  const [doctorRecommendations, setDoctorRecommendations] = useState<RecommendDoctorsOutput | null>(null);
  const [searchArea, setSearchArea] = useState('Mysore');

  const [isLoadingSymptomAnalysis, setIsLoadingSymptomAnalysis] = useState(false);
  const [isLoadingDiagnosis, setIsLoadingDiagnosis] = useState(false);
  const [isLoadingLifestyle, setIsLoadingLifestyle] = useState(false);
  const [isLoadingDoctors, setIsLoadingDoctors] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [historyRefresh, setHistoryRefresh] = useState(0);
  const [apiKey, setApiKey] = useState<string>('');
  const [keyLoaded, setKeyLoaded] = useState(false);

  useEffect(() => {
    setApiKey(getSavedApiKey());
    setKeyLoaded(true);
  }, []);

  const resetFlow = () => {
    setStepIndex(0);
    setSymptomInput(null);
    setSavedEntryId(null);
    setSymptomAnalysisResult(null);
    setDiagnosisSuggestionResult(null);
    setSelectedDiagnosis(null);
    setLifestyleAdjustmentsResult(null);
    setDoctorRecommendations(null);
    setSearchArea('Mysore');
    setError(null);
  };

  const buildSummaryText = () => {
    if (!symptomInput || !symptomAnalysisResult) return '';
    const lines = [
      'Dr.ZenBot Health Summary',
      `Symptoms: ${symptomInput.symptoms}`,
      symptomInput.duration ? `Duration: ${symptomInput.duration}` : '',
      symptomInput.severity ? `Severity: ${symptomInput.severity}/10` : '',
      `Care level: ${symptomAnalysisResult.urgencyLevel.replace('_', ' ')}`,
      `Summary: ${symptomAnalysisResult.urgencySummary}`,
      '',
      'Potential causes:',
      ...symptomAnalysisResult.potentialConditions.map((item) => `- ${item}`),
      '',
      'Recommended next steps:',
      ...symptomAnalysisResult.recommendations.map((item) => `- ${item}`),
    ];

    if (diagnosisSuggestionResult && diagnosisSuggestionResult.diagnoses.length > 0) {
      lines.push('', 'Possible diagnoses:');
      diagnosisSuggestionResult.diagnoses.forEach((d) => {
        lines.push(`- ${d.name} (${Math.round(d.confidence * 100)}%)`);
      });
    }

    lines.push('', 'Note: Informational only. Consult a qualified clinician.');
    return lines.filter((line, idx) => line !== '' || idx > 0).join('\n');
  };

  const handleCopySummary = async () => {
    const text = buildSummaryText();
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      toast({ title: 'Summary copied', description: 'Ready to paste or share with your doctor.' });
    } catch {
      toast({ title: 'Copy failed', description: 'Your browser blocked clipboard access.', variant: 'destructive' });
    }
  };

  const handleShareSummary = async () => {
    const text = buildSummaryText();
    if (!text) return;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Dr.ZenBot Health Summary', text });
        return;
      } catch {
        // User cancelled or share unavailable
      }
    }
    await handleCopySummary();
  };

  const onSymptomSubmit = async (data: SymptomAnalyzerInput) => {
    setIsLoadingSymptomAnalysis(true);
    setError(null);
    setSymptomInput(data);
    setDiagnosisSuggestionResult(null);
    setLifestyleAdjustmentsResult(null);
    setDoctorRecommendations(null);

    try {
      const result = await handleAnalyzeSymptoms(data, undefined, apiKey || undefined);
      if ('error' in result) {
        setError(result.error);
        toast({ title: 'Analysis failed', description: result.error, variant: 'destructive' });
      } else {
        setSymptomAnalysisResult(result);
        setStepIndex(1);
        const saved = saveLocalHistoryEntry({
          symptoms: data.symptoms,
          medicalHistory: data.medicalHistory,
          severity: data.severity,
          duration: data.duration,
          urgencyLevel: result.urgencyLevel,
          urgencySummary: result.urgencySummary,
          potentialConditions: result.potentialConditions,
          recommendations: result.recommendations,
        });
        if (saved) {
          setSavedEntryId(saved.id);
          setHistoryRefresh((prev) => prev + 1);
        }
      }
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Unexpected error during symptom analysis.';
      setError(message);
      toast({ title: 'Analysis failed', description: message, variant: 'destructive' });
    } finally {
      setIsLoadingSymptomAnalysis(false);
    }
  };

  const onGetDiagnosis = async () => {
    if (!symptomInput?.symptoms) return;
    setIsLoadingDiagnosis(true);
    setError(null);
    try {
      const result = await handleSuggestDiagnosis(
        {
          symptoms: symptomInput.symptoms,
          medicalHistory: symptomInput.medicalHistory,
          severity: symptomInput.severity,
          duration: symptomInput.duration,
        },
        apiKey || undefined
      );
      if ('error' in result) {
        setError(result.error);
        toast({ title: 'Diagnosis failed', description: result.error, variant: 'destructive' });
      } else {
        setDiagnosisSuggestionResult(result);
        setSelectedDiagnosis(result.diagnoses[0]?.name || null);
        setStepIndex(2);
        if (savedEntryId && result.diagnoses.length > 0) {
          attachDiagnosesToEntry(savedEntryId, result.diagnoses);
          setHistoryRefresh((prev) => prev + 1);
        }
      }
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Unexpected error while loading diagnoses.';
      setError(message);
      toast({ title: 'Diagnosis failed', description: message, variant: 'destructive' });
    } finally {
      setIsLoadingDiagnosis(false);
    }
  };

  const onSelectDiagnosis = (diagnosis: string) => {
    if (diagnosis !== selectedDiagnosis) {
      setSelectedDiagnosis(diagnosis);
      setLifestyleAdjustmentsResult(null);
    }
  };

  const onGetLifestyleAdjustments = async (diagnosis: string) => {
    setIsLoadingLifestyle(true);
    setError(null);
    try {
      const result = await handleGetLifestyleAdjustments({ diagnosis }, apiKey || undefined);
      if ('error' in result) {
        setError(result.error);
        toast({ title: 'Plan failed', description: result.error, variant: 'destructive' });
      } else {
        setLifestyleAdjustmentsResult(result);
      }
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Unexpected error while generating plan.';
      setError(message);
      toast({ title: 'Plan failed', description: message, variant: 'destructive' });
    } finally {
      setIsLoadingLifestyle(false);
    }
  };

  const onFindDoctors = async () => {
    if (!diagnosisSuggestionResult || diagnosisSuggestionResult.diagnoses.length === 0) return;
    setIsLoadingDoctors(true);
    setError(null);
    try {
      const result = await handleRecommendDoctors({
        diagnoses: diagnosisSuggestionResult.diagnoses.map((d) => d.name),
        area: searchArea.trim() || undefined,
      });
      if ('error' in result) {
        setError(result.error);
        setDoctorRecommendations({ doctors: [] });
      } else {
        setDoctorRecommendations(result);
      }
      setStepIndex(3);
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Unexpected error while searching clinics.';
      setError(message);
      setDoctorRecommendations({ doctors: [] });
      setStepIndex(3);
    } finally {
      setIsLoadingDoctors(false);
    }
  };

  const handleSearchAnotherArea = () => {
    setDoctorRecommendations(null);
    setStepIndex(2);
    setError(null);
  };

  const handleHistoryCleared = useCallback(() => {
    setHistoryRefresh((prev) => prev + 1);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4 sm:h-16 sm:px-6">
          <DrZenBotLogo />

          <div className="flex items-center gap-2">
            <nav className="hidden items-center gap-1 rounded-md border bg-muted/40 p-1 sm:flex">
              <button
                type="button"
                onClick={() => setActiveTab('check')}
                className={`rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                  activeTab === 'check'
                    ? 'bg-background text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Assistant
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('progress')}
                className={`rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                  activeTab === 'progress'
                    ? 'bg-background text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Progress
              </button>
            </nav>
            <SettingsMenu onHistoryCleared={handleHistoryCleared} onApiKeyChange={setApiKey} />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-24 pt-5 sm:px-6 sm:pb-12 sm:pt-8">
        {activeTab === 'check' ? (
          <div className="space-y-5">
            <Disclaimer />

            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {STEPS.map((label, idx) => {
                const isDone = stepIndex > idx;
                const isCurrent = stepIndex === idx;
                return (
                  <div key={label} className="flex items-center gap-2 shrink-0">
                    <span
                      className={`text-xs font-medium transition-colors ${
                        isCurrent
                          ? 'text-primary font-semibold'
                          : isDone
                            ? 'text-foreground'
                            : 'text-muted-foreground'
                      }`}
                    >
                      {idx + 1}. {label}
                    </span>
                    {idx < STEPS.length - 1 && <span className="text-xs text-border">/</span>}
                  </div>
                );
              })}
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Something went wrong</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {stepIndex > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <Button onClick={resetFlow} variant="outline" size="sm" className="h-9">
                  <RefreshCw className="mr-1.5 h-3.5 w-3.5" /> New check
                </Button>
                <Button onClick={handleCopySummary} variant="outline" size="sm" className="h-9">
                  <Copy className="mr-1.5 h-3.5 w-3.5" /> Copy summary
                </Button>
                <Button onClick={handleShareSummary} variant="outline" size="sm" className="h-9 sm:hidden">
                  <Share2 className="mr-1.5 h-3.5 w-3.5" /> Share
                </Button>
              </div>
            )}

            {keyLoaded && !apiKey && stepIndex === 0 && (
              <ApiKeyCard onKeySaved={setApiKey} />
            )}

            {stepIndex === 0 && !isLoadingSymptomAnalysis && (
              <SymptomAnalyzerForm
                onSubmit={onSymptomSubmit}
                isLoading={isLoadingSymptomAnalysis}
                apiKey={apiKey || undefined}
              />
            )}

            {isLoadingSymptomAnalysis && <LoadingSkeleton label="Analyzing symptoms..." />}

            {stepIndex >= 1 && symptomAnalysisResult && (
              <DiagnosisDisplay
                analysis={symptomAnalysisResult}
                onGetDiagnosis={onGetDiagnosis}
                isLoading={isLoadingDiagnosis}
                showNextAction={stepIndex === 1 && !isLoadingDiagnosis}
              />
            )}

            {isLoadingDiagnosis && <LoadingSkeleton label="Evaluating possible diagnoses..." />}

            {stepIndex >= 2 && diagnosisSuggestionResult && (
              <LifestyleAdjustmentsDisplay
                diagnosisSuggestion={diagnosisSuggestionResult}
                lifestyleAdjustments={lifestyleAdjustmentsResult}
                selectedDiagnosis={selectedDiagnosis}
                onSelectDiagnosis={onSelectDiagnosis}
                onGetLifestyleAdjustments={onGetLifestyleAdjustments}
                isLoadingLifestyle={isLoadingLifestyle}
              />
            )}

            {isLoadingLifestyle && <LoadingSkeleton label="Building lifestyle plan..." />}

            {stepIndex >= 2 && diagnosisSuggestionResult && !doctorRecommendations && !isLoadingDoctors && (
              <Card className="w-full border shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg font-semibold">Find local care</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Input
                    placeholder="City (sample directory covers Mysore)"
                    value={searchArea}
                    onChange={(e) => setSearchArea(e.target.value)}
                    className="h-11 text-base sm:text-sm"
                    aria-label="City for doctor search"
                  />
                </CardContent>
                <CardFooter>
                  <Button
                    onClick={onFindDoctors}
                    disabled={isLoadingDoctors}
                    className="h-11 w-full bg-primary text-sm font-medium text-primary-foreground hover:bg-primary/90 sm:w-auto sm:px-6"
                  >
                    <Search className="mr-2 h-4 w-4" /> Find doctors
                  </Button>
                </CardFooter>
              </Card>
            )}

            {isLoadingDoctors && <LoadingSkeleton label="Searching clinics..." />}

            {stepIndex >= 3 && doctorRecommendations && !isLoadingDoctors && (
              <DoctorRecommendationsDisplay
                recommendations={doctorRecommendations}
                onSearchAnotherArea={handleSearchAnotherArea}
              />
            )}
          </div>
        ) : (
          <PastAnalysesDisplay refreshSignal={historyRefresh} />
        )}
      </main>

      <nav className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 backdrop-blur sm:hidden">
        <div className="mx-auto grid h-14 max-w-md grid-cols-2">
          <button
            type="button"
            onClick={() => setActiveTab('check')}
            className={`flex flex-col items-center justify-center gap-0.5 text-xs font-medium ${
              activeTab === 'check' ? 'text-primary' : 'text-muted-foreground'
            }`}
          >
            <Activity className="h-4 w-4" />
            <span>Assistant</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('progress')}
            className={`flex flex-col items-center justify-center gap-0.5 text-xs font-medium ${
              activeTab === 'progress' ? 'text-primary' : 'text-muted-foreground'
            }`}
          >
            <History className="h-4 w-4" />
            <span>Progress</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
