'use client';

import { useMemo, useState } from 'react';
import type { RecommendDoctorsOutput } from '@/ai/types/recommend-doctors.types';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MapPin, Navigation, Phone, RotateCcw } from 'lucide-react';

interface DoctorRecommendationsDisplayProps {
  recommendations: RecommendDoctorsOutput;
  onSearchAnotherArea?: () => void;
}

function getInitials(name: string): string {
  const cleaned = name.replace(/^(Dr\.|Mysore City Clinic -)\s*/i, '').trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function DoctorRecommendationsDisplay({
  recommendations,
  onSearchAnotherArea,
}: DoctorRecommendationsDisplayProps) {
  const [activeSpecialty, setActiveSpecialty] = useState<string>('All');

  const specialties = useMemo(() => {
    const unique = Array.from(new Set(recommendations.doctors.map((d) => d.specialty)));
    return ['All', ...unique];
  }, [recommendations.doctors]);

  const filteredDoctors = useMemo(() => {
    if (activeSpecialty === 'All') return recommendations.doctors;
    return recommendations.doctors.filter((d) => d.specialty === activeSpecialty);
  }, [recommendations.doctors, activeSpecialty]);

  if (!recommendations.doctors || recommendations.doctors.length === 0) {
    return (
      <Card className="w-full border shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold">Nearby care</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            No matching clinics found for that area. The sample directory currently covers Mysore.
          </p>
        </CardContent>
        {onSearchAnotherArea && (
          <CardFooter>
            <Button onClick={onSearchAnotherArea} variant="outline" className="h-10">
              <RotateCcw className="mr-2 h-4 w-4" /> Change area
            </Button>
          </CardFooter>
        )}
      </Card>
    );
  }

  return (
    <Card className="w-full border shadow-sm">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-semibold">Nearby care</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {specialties.length > 2 && (
          <div className="flex flex-wrap gap-2">
            {specialties.map((specialty) => (
              <button
                key={specialty}
                type="button"
                onClick={() => setActiveSpecialty(specialty)}
                className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                  activeSpecialty === specialty
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-background text-foreground hover:bg-accent'
                }`}
              >
                {specialty}
              </button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {filteredDoctors.map((doctor) => {
            const telHref = `tel:${doctor.phone.replace(/\s+/g, '')}`;
            const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              `${doctor.name} ${doctor.address}`
            )}`;

            return (
              <div key={doctor.id} className="flex flex-col rounded-lg border bg-background p-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-accent text-xs font-bold text-primary">
                    {getInitials(doctor.name)}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-foreground leading-snug">
                      {doctor.name}
                    </h3>
                    <p className="text-xs font-medium text-primary">{doctor.specialty}</p>
                  </div>
                </div>

                <div className="mt-3 space-y-1.5 text-xs text-muted-foreground">
                  <p className="flex items-start gap-1.5 leading-relaxed">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{doctor.address}</span>
                  </p>
                </div>

                <div className="mt-4 flex items-center gap-2 pt-2 border-t">
                  <Button asChild size="sm" variant="outline" className="h-9 flex-1 text-xs">
                    <a href={telHref}>
                      <Phone className="mr-1.5 h-3.5 w-3.5" /> Call
                    </a>
                  </Button>
                  <Button asChild size="sm" variant="outline" className="h-9 flex-1 text-xs">
                    <a href={mapsHref} target="_blank" rel="noopener noreferrer">
                      <Navigation className="mr-1.5 h-3.5 w-3.5" /> Maps
                    </a>
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
      {onSearchAnotherArea && (
        <CardFooter className="pt-2">
          <Button onClick={onSearchAnotherArea} variant="outline" size="sm" className="h-9">
            <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Change area
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
