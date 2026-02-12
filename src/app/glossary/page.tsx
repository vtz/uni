'use client';

import { useState, useMemo } from 'react';
import { glossaryTerms, getGlossaryCategories, searchGlossary } from '@/lib/glossary';
import { Search, BookOpen, ExternalLink } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import Link from 'next/link';

export default function GlossaryPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const categories = useMemo(() => getGlossaryCategories(), []);

  const filteredTerms = useMemo(() => {
    let terms = searchQuery ? searchGlossary(searchQuery) : glossaryTerms;
    if (selectedCategory) {
      terms = terms.filter((t) => t.category === selectedCategory);
    }
    return terms;
  }, [searchQuery, selectedCategory]);

  const groupedTerms = useMemo(() => {
    const groups: Record<string, typeof filteredTerms> = {};
    for (const term of filteredTerms) {
      if (!groups[term.category]) groups[term.category] = [];
      groups[term.category]!.push(term);
    }
    return groups;
  }, [filteredTerms]);

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="border-b bg-background">
        <div className="mx-auto max-w-4xl px-6 py-8">
          <Link
            href="/"
            className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            &larr; Back to home
          </Link>
          <div className="flex items-center gap-3">
            <BookOpen className="h-8 w-8 text-primary" />
            <div>
              <h1 className="text-3xl font-bold">Admissions Glossary</h1>
              <p className="mt-1 text-muted-foreground">
                Key terms and definitions for US university admissions
              </p>
            </div>
          </div>

          <div className="relative mt-6">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search terms..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedCategory(null)}
              className={cn(
                'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                !selectedCategory
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'hover:bg-accent',
              )}
            >
              All ({glossaryTerms.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat === selectedCategory ? null : cat)}
                className={cn(
                  'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                  selectedCategory === cat
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'hover:bg-accent',
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-8">
        {Object.keys(groupedTerms).length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-lg font-semibold">No terms found</p>
            <p className="mt-1 text-sm text-muted-foreground">Try a different search query.</p>
          </div>
        ) : (
          <div className="space-y-8">
            {Object.entries(groupedTerms).map(([category, terms]) => (
              <section key={category}>
                <h2 className="mb-4 text-lg font-semibold text-primary">{category}</h2>
                <div className="space-y-3">
                  {terms.map((term) => (
                    <div key={term.term} className="rounded-lg border bg-card p-4 shadow-sm">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold">{term.term}</h3>
                            {term.abbreviation && (
                              <span className="rounded bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                                {term.abbreviation}
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                            {term.definition}
                          </p>
                        </div>
                      </div>
                      {term.relatedTerms && term.relatedTerms.length > 0 && (
                        <div className="mt-3 flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">Related:</span>
                          {term.relatedTerms.map((rt) => (
                            <button
                              key={rt}
                              onClick={() => setSearchQuery(rt)}
                              className="inline-flex items-center gap-0.5 rounded bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
                            >
                              {rt} <ExternalLink className="h-2.5 w-2.5" />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
