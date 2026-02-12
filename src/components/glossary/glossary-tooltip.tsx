'use client';

import { useState, useRef, useEffect, type ReactNode } from 'react';
import { findGlossaryTerm } from '@/lib/glossary';
import { cn } from '@/lib/utils';

interface GlossaryTooltipProps {
  term: string;
  children?: ReactNode;
}

export function GlossaryTooltip({ term, children }: GlossaryTooltipProps) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  const glossaryTerm = findGlossaryTerm(term);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!glossaryTerm) {
    return <span>{children ?? term}</span>;
  }

  return (
    <span ref={ref} className="relative inline-block">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        onMouseEnter={() => setIsOpen(true)}
        onMouseLeave={() => setIsOpen(false)}
        className="cursor-help border-b border-dashed border-primary/50 text-primary/80 transition-colors hover:text-primary"
        aria-label={`Definition of ${glossaryTerm.term}`}
      >
        {children ?? glossaryTerm.abbreviation ?? glossaryTerm.term}
      </button>

      {isOpen && (
        <div
          className={cn(
            'absolute bottom-full left-1/2 z-50 mb-2 w-72 -translate-x-1/2 rounded-lg border bg-popover p-3 shadow-lg',
            'animate-in fade-in-0 zoom-in-95',
          )}
          role="tooltip"
        >
          <div className="mb-1 flex items-center gap-2">
            <span className="font-semibold text-sm">{glossaryTerm.term}</span>
            {glossaryTerm.abbreviation && (
              <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                {glossaryTerm.abbreviation}
              </span>
            )}
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">{glossaryTerm.definition}</p>
          {glossaryTerm.relatedTerms && glossaryTerm.relatedTerms.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1">
              {glossaryTerm.relatedTerms.map((rt) => (
                <span
                  key={rt}
                  className="rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground"
                >
                  {rt}
                </span>
              ))}
            </div>
          )}
          <div className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 border-b border-r bg-popover" />
        </div>
      )}
    </span>
  );
}
