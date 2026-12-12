import React from 'react';
import { Bug, Wind, Waves, Syringe, Globe2, FlaskConical, Layers, LucideIcon } from 'lucide-react';

const PETA: Record<string, LucideIcon> = { Bug, Wind, Waves, Syringe, Globe2, FlaskConical, Layers };

/** Ikon modul dari nama ikon lucide di disease_modules.json / store skenario. */
export const ModulIcon: React.FC<{ ikon: string; className?: string }> = ({ ikon, className = 'h-4 w-4' }) => {
  const Ikon = PETA[ikon] ?? Layers;
  return <Ikon className={className} aria-hidden="true" />;
};
