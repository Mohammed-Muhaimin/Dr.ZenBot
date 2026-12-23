'use client';

import { useState, useRef } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Camera, FileScan, FileText, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import type { SymptomAnalyzerInput } from '@/ai/types/symptom-analyzer.types';
import { handleAnalyzeMedicalReportImage } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';

const MAX_FILE_SIZE_BYTES = 8 * 1024 * 1024;

const SAMPLE_PROMPTS = [
  {
    label: 'Headache and fever',
    symptoms: 'Throbbing headache with mild fever and body ache since two days ago. Slightly sensitive to bright light.',
    duration: '2-3 days',
    severity: 5,
  },
  {
    label: 'Persistent cough',
    symptoms: 'Dry cough that gets worse at night, mild sore throat, and fatigue for about a week.',
    duration: '1 week',
    severity: 4,
  },
  {
    label: 'Lower back pain',
    symptoms: 'Dull lower back pain after sitting for long hours, stiffness in the morning that eases after walking.',
    duration: '2+ weeks',
    severity: 6,
  },
];

const formSchema = z.object({
  symptoms: z.string().min(10, { message: 'Describe your symptoms in at least 10 characters.' }),
  medicalHistory: z.string().optional(),
  duration: z.string().optional(),
  severity: z.number().min(1).max(10).optional(),
});

type SymptomFormValues = z.infer<typeof formSchema>;

interface SymptomAnalyzerFormProps {
  onSubmit: (data: SymptomAnalyzerInput) => Promise<void>;
  isLoading: boolean;
  initialMedicalHistory?: string;
  apiKey?: string;
}

export function SymptomAnalyzerForm({
  onSubmit,
  isLoading,
  initialMedicalHistory,
  apiKey,
}: SymptomAnalyzerFormProps) {
  const form = useForm<SymptomFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      symptoms: '',
      medicalHistory: initialMedicalHistory || '',
      duration: '2-3 days',
      severity: 5,
    },
  });

  const { toast } = useToast();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isAnalyzingReport, setIsAnalyzingReport] = useState(false);
  const [extractedFindings, setExtractedFindings] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const severityValue = form.watch('severity') ?? 5;

  const applySample = (sample: (typeof SAMPLE_PROMPTS)[number]) => {
    form.setValue('symptoms', sample.symptoms, { shouldValidate: true });
    form.setValue('duration', sample.duration);
    form.setValue('severity', sample.severity);
  };

  const syncFindingsToHistory = (findings: string[]) => {
    const baseText = (form.getValues('medicalHistory') || '')
      .split('\n\nReport findings:')[0]
      .trim();
    if (findings.length === 0) {
      form.setValue('medicalHistory', baseText);
      return;
    }
    const appended = `Report findings: ${findings.join(', ')}`;
    form.setValue('medicalHistory', baseText ? `${baseText}\n\n${appended}` : appended);
  };

  const removeFinding = (index: number) => {
    const next = extractedFindings.filter((_, i) => i !== index);
    setExtractedFindings(next);
    syncFindingsToHistory(next);
  };

  const handleSelectedFile = (file: File | null) => {
    if (!file) {
      setSelectedFile(null);
      setPreviewUrl(null);
      return;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      toast({
        title: 'File too large',
        description: 'Select an image or PDF smaller than 8 MB.',
        variant: 'destructive',
      });
      return;
    }
    setSelectedFile(file);
    if (file.type.startsWith('image/')) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    } else {
      setPreviewUrl(null);
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null;
    handleSelectedFile(file);
  };

  const clearSelectedFile = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  };

  const handleAnalyzeReport = async () => {
    if (!selectedFile) {
      toast({
        title: 'No file selected',
        description: 'Choose an image or PDF report first.',
        variant: 'destructive',
      });
      return;
    }

    setIsAnalyzingReport(true);
    try {
      const base64data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Could not read the selected file.'));
        reader.readAsDataURL(selectedFile);
      });

      const result = await handleAnalyzeMedicalReportImage({ reportImageUri: base64data }, apiKey);

      if ('error' in result) {
        toast({ title: 'Report scan failed', description: result.error, variant: 'destructive' });
      } else {
        const incoming =
          result.findings && result.findings.length > 0
            ? result.findings
            : result.extractedMedicalProblems
              ? [result.extractedMedicalProblems]
              : [];

        if (incoming.length > 0) {
          const merged = Array.from(new Set([...extractedFindings, ...incoming]));
          setExtractedFindings(merged);
          syncFindingsToHistory(merged);
          toast({ title: 'Report scanned', description: `${incoming.length} finding(s) added to history.` });
        } else {
          toast({ title: 'No findings detected', description: 'You can add details manually.' });
        }
        clearSelectedFile();
      }
    } catch (error) {
      toast({
        title: 'Report scan failed',
        description: error instanceof Error ? error.message : 'Unexpected error while reading file.',
        variant: 'destructive',
      });
    } finally {
      setIsAnalyzingReport(false);
    }
  };

  const handleSubmit: SubmitHandler<SymptomFormValues> = async (data) => {
    await onSubmit({
      symptoms: data.symptoms,
      medicalHistory: data.medicalHistory?.trim() || undefined,
      duration: data.duration,
      severity: data.severity,
    });
  };

  return (
    <Card className="w-full border shadow-sm">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-semibold">Symptom check</CardTitle>
      </CardHeader>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)}>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">Examples</p>
              <div className="flex flex-wrap gap-2">
                {SAMPLE_PROMPTS.map((sample) => (
                  <button
                    key={sample.label}
                    type="button"
                    onClick={() => applySample(sample)}
                    className="rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-accent"
                  >
                    {sample.label}
                  </button>
                ))}
              </div>
            </div>

            <FormField
              control={form.control}
              name="symptoms"
              render={({ field }) => (
                <FormItem>
                  <FormLabel htmlFor="symptoms">Symptoms</FormLabel>
                  <FormControl>
                    <Textarea
                      id="symptoms"
                      placeholder="Describe what you feel, when it started, and any triggers."
                      rows={4}
                      className="resize-none text-base"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="duration"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Duration</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="h-11 text-base sm:text-sm">
                          <SelectValue placeholder="Select duration" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Today">Today</SelectItem>
                        <SelectItem value="2-3 days">2 to 3 days</SelectItem>
                        <SelectItem value="1 week">About a week</SelectItem>
                        <SelectItem value="2+ weeks">2 weeks or more</SelectItem>
                        <SelectItem value="Ongoing">Ongoing condition</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="severity"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center justify-between">
                      <FormLabel>Severity</FormLabel>
                      <span className="text-sm font-semibold text-primary">{severityValue} / 10</span>
                    </div>
                    <FormControl>
                      <div className="pt-3">
                        <Slider
                          min={1}
                          max={10}
                          step={1}
                          value={[field.value ?? 5]}
                          onValueChange={(vals) => field.onChange(vals[0])}
                        />
                      </div>
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="medicalHistory"
              render={({ field }) => (
                <FormItem>
                  <FormLabel htmlFor="medicalHistory">Medical history (optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      id="medicalHistory"
                      placeholder="Pre-existing conditions, medications, or allergies."
                      rows={3}
                      className="resize-none text-base"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {extractedFindings.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground">Extracted from report</p>
                <div className="flex flex-wrap gap-2">
                  {extractedFindings.map((finding, index) => (
                    <span
                      key={`${finding}-${index}`}
                      className="inline-flex items-center gap-1.5 rounded-md border border-primary/30 bg-accent/60 px-2.5 py-1 text-xs font-medium text-foreground"
                    >
                      {finding}
                      <button
                        type="button"
                        onClick={() => removeFinding(index)}
                        className="text-muted-foreground hover:text-foreground"
                        aria-label={`Remove ${finding}`}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-3 rounded-lg border border-dashed p-4">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="medical-report-upload" className="text-sm font-medium">
                  Medical report (image or PDF)
                </Label>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <Input
                  id="medical-report-upload"
                  type="file"
                  accept="image/png,image/jpeg,image/webp,application/pdf"
                  onChange={handleFileChange}
                  ref={fileInputRef}
                  className="h-10 text-sm file:mr-3 file:text-xs file:font-medium"
                  disabled={isLoading || isAnalyzingReport}
                />
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleFileChange}
                  ref={cameraInputRef}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => cameraInputRef.current?.click()}
                  disabled={isLoading || isAnalyzingReport}
                  className="h-10 shrink-0 sm:hidden"
                >
                  <Camera className="mr-2 h-4 w-4" /> Take photo
                </Button>
              </div>

              {selectedFile && (
                <div className="flex items-center justify-between gap-3 rounded-md border bg-muted/40 p-2.5">
                  <div className="flex items-center gap-3 min-w-0">
                    {previewUrl ? (
                      <img
                        src={previewUrl}
                        alt="Report preview"
                        className="h-11 w-11 rounded object-cover border shrink-0"
                      />
                    ) : (
                      <div className="flex h-11 w-11 items-center justify-center rounded border bg-background shrink-0">
                        <FileText className="h-5 w-5 text-primary" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-foreground">{selectedFile.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {(selectedFile.size / 1024).toFixed(0)} KB
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Button
                      type="button"
                      size="sm"
                      onClick={handleAnalyzeReport}
                      disabled={isLoading || isAnalyzingReport}
                      className="h-9 bg-primary text-primary-foreground hover:bg-primary/90"
                    >
                      <FileScan className="mr-1.5 h-3.5 w-3.5" />
                      {isAnalyzingReport ? 'Scanning...' : 'Scan'}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={clearSelectedFile}
                      disabled={isAnalyzingReport}
                      className="h-9 w-9"
                      aria-label="Remove file"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </CardContent>

          <CardFooter className="pt-2">
            <Button
              type="submit"
              disabled={isLoading || isAnalyzingReport}
              className="h-11 w-full bg-primary text-base font-medium text-primary-foreground hover:bg-primary/90 sm:w-auto sm:px-6 sm:text-sm"
            >
              {isLoading ? 'Analyzing...' : 'Analyze symptoms'}
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
