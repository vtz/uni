'use client';

import { useState, useMemo } from 'react';
import { Search, Heart, ArrowUpDown, LayoutGrid, Table2, FileText, ArrowRight } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { universities } from '@/lib/universities-data';

// Transform JSON data for listing
const UNIVERSITIES = universities.map((u) => ({
  id: u.university_id,
  name: u.name,
  shortName: u.short_name,
  city: u.city,
  type: u.type === 'private_nonprofit' ? 'private' : u.type,
  acceptanceRate: u.admission.acceptance_rate_overall,
  gpa25: u.admission.gpa_admitted_25th,
  gpa75: u.admission.gpa_admitted_75th,
  satLow: u.admission.sat_composite_25th,
  satHigh: u.admission.sat_composite_75th,
  actLow: u.admission.act_composite_25th,
  actHigh: u.admission.act_composite_75th,
  tuitionIn: u.costs.tuition_in_state ?? u.costs.tuition ?? 0,
  tuitionOut: u.costs.tuition_out_of_state ?? u.costs.tuition ?? 0,
  applicationFee: u.costs.application_fee,
  essaysRequired: u.application.essays.required_count,
  essaysOptional: u.application.essays.optional_count,
  brightFutures: u.accepts_bright_futures,
  slug: u.university_id,
}));

type SortField = 'name' | 'acceptanceRate' | 'gpa75' | 'satHigh' | 'tuitionIn' | 'tuitionOut';

export default function UniversitiesPage() {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [sortField, setSortField] = useState<SortField>('acceptanceRate');
  const [sortAsc, setSortAsc] = useState<boolean>(true);
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSort = (field: SortField) => {
    if (sortField === field) setSortAsc(!sortAsc);
    else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const filtered = useMemo(() => {
    let unis = UNIVERSITIES;
    if (search) {
      const q = search.toLowerCase();
      unis = unis.filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.shortName.toLowerCase().includes(q) ||
          u.city.toLowerCase().includes(q),
      );
    }
    if (typeFilter !== 'all') unis = unis.filter((u) => u.type === typeFilter);
    unis = [...unis].sort((a, b) => {
      const av = a[sortField] ?? 0;
      const bv = b[sortField] ?? 0;
      if (typeof av === 'string' && typeof bv === 'string')
        return sortAsc ? av.localeCompare(bv) : bv.localeCompare(av);
      return sortAsc ? (av as number) - (bv as number) : (bv as number) - (av as number);
    });
    return unis;
  }, [search, typeFilter, sortField, sortAsc]);

  const fmt = (n: number) =>
    n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="border-b bg-background">
        <div className="mx-auto max-w-7xl px-6 py-8">
          <Link
            href="/dashboard"
            className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            &larr; Dashboard
          </Link>
          <h1 className="text-3xl font-bold">Florida Universities</h1>
          <p className="mt-1 text-muted-foreground">
            Compare {UNIVERSITIES.length} universities — click any card for full details, essays
            &amp; tips
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search universities..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-36"
            >
              <option value="all">All Types</option>
              <option value="public">Public</option>
              <option value="private">Private</option>
            </Select>
            <Select
              value={sortField}
              onChange={(e) => setSortField(e.target.value as SortField)}
              className="w-44"
            >
              <option value="acceptanceRate">Acceptance Rate</option>
              <option value="name">Name</option>
              <option value="gpa75">GPA (75th)</option>
              <option value="satHigh">SAT High</option>
              <option value="tuitionIn">In-State Tuition</option>
              <option value="tuitionOut">Out-State Tuition</option>
            </Select>
            <button
              onClick={() => setSortAsc(!sortAsc)}
              className="rounded-lg border p-2 hover:bg-accent"
              title="Toggle sort direction"
            >
              <ArrowUpDown className="h-4 w-4" />
            </button>
            <div className="flex rounded-lg border">
              <button
                onClick={() => setViewMode('cards')}
                className={cn('rounded-l-lg p-2', viewMode === 'cards' && 'bg-accent')}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={cn('rounded-r-lg p-2', viewMode === 'table' && 'bg-accent')}
              >
                <Table2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        {viewMode === 'cards' ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((uni) => (
              <Link
                key={uni.id}
                href={`/universities/${uni.slug}`}
                className="group rounded-xl border bg-card shadow-sm transition-all hover:shadow-md hover:border-primary/30"
              >
                <div className="p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold group-hover:text-primary">{uni.name}</h3>
                        <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-bold text-muted-foreground">
                          {uni.shortName}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {uni.city} &middot; {uni.type === 'public' ? 'Public' : 'Private'}
                      </p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        toggleFavorite(uni.id);
                      }}
                      className="rounded p-1 hover:bg-accent"
                    >
                      <Heart
                        className={cn(
                          'h-4 w-4',
                          favorites.has(uni.id)
                            ? 'fill-red-500 text-red-500'
                            : 'text-muted-foreground',
                        )}
                      />
                    </button>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-xs text-muted-foreground">Acceptance</p>
                      <p className="font-semibold">{uni.acceptanceRate}%</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">GPA (25th-75th)</p>
                      <p className="font-semibold">
                        {uni.gpa25 ?? '—'} – {uni.gpa75 ?? '—'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">SAT Range</p>
                      <p className="font-semibold">
                        {uni.satLow ?? '—'} – {uni.satHigh ?? '—'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">In-State</p>
                      <p className="font-semibold">{fmt(uni.tuitionIn)}/yr</p>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    {uni.essaysRequired > 0 && (
                      <span className="inline-flex items-center gap-0.5 rounded bg-red-100 px-2 py-0.5 text-[10px] font-medium text-red-700 dark:bg-red-950/40 dark:text-red-400">
                        <FileText className="h-2.5 w-2.5" /> {uni.essaysRequired} required
                      </span>
                    )}
                    {uni.essaysOptional > 0 && (
                      <span className="inline-flex items-center gap-0.5 rounded bg-amber-100 px-2 py-0.5 text-[10px] font-medium text-amber-700 dark:bg-amber-950/40 dark:text-amber-400">
                        <FileText className="h-2.5 w-2.5" /> {uni.essaysOptional} optional
                      </span>
                    )}
                    {uni.essaysRequired === 0 && uni.essaysOptional === 0 && (
                      <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-medium text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">
                        No essays
                      </span>
                    )}
                    {uni.brightFutures && (
                      <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-medium text-amber-700 dark:bg-amber-950/40 dark:text-amber-400">
                        Bright Futures
                      </span>
                    )}
                  </div>
                  <div className="mt-3 flex items-center gap-1 text-xs font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
                    View details <ArrowRight className="h-3 w-3" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border bg-card">
            <table className="w-full text-sm">
              <thead className="border-b bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left font-medium">&nbsp;</th>
                  {[
                    { field: 'name', label: 'University' },
                    { field: 'acceptanceRate', label: 'Accept %' },
                    { field: 'gpa75', label: 'GPA (75th)' },
                    { field: 'satHigh', label: 'SAT Range' },
                    { field: 'tuitionIn', label: 'In-State' },
                    { field: 'tuitionOut', label: 'Out-State' },
                  ].map((col) => (
                    <th
                      key={col.field}
                      className="cursor-pointer px-4 py-3 text-left font-medium hover:text-primary"
                      onClick={() => toggleSort(col.field as SortField)}
                    >
                      {col.label} {sortField === col.field && (sortAsc ? '↑' : '↓')}
                    </th>
                  ))}
                  <th className="px-4 py-3 text-left font-medium">Essays</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((uni) => (
                  <tr key={uni.id} className="border-b last:border-0 hover:bg-muted/30">
                    <td className="px-4 py-3">
                      <button onClick={() => toggleFavorite(uni.id)}>
                        <Heart
                          className={cn(
                            'h-4 w-4',
                            favorites.has(uni.id)
                              ? 'fill-red-500 text-red-500'
                              : 'text-muted-foreground/40',
                          )}
                        />
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/universities/${uni.slug}`}
                        className="font-medium hover:text-primary hover:underline"
                      >
                        {uni.shortName}
                      </Link>
                    </td>
                    <td className="px-4 py-3">{uni.acceptanceRate}%</td>
                    <td className="px-4 py-3">{uni.gpa75 ?? '—'}</td>
                    <td className="px-4 py-3">
                      {uni.satLow ?? '—'} – {uni.satHigh ?? '—'}
                    </td>
                    <td className="px-4 py-3">{fmt(uni.tuitionIn)}</td>
                    <td className="px-4 py-3">{fmt(uni.tuitionOut)}</td>
                    <td className="px-4 py-3">
                      {uni.essaysRequired > 0 ? (
                        <span className="text-xs text-red-600 dark:text-red-400">
                          {uni.essaysRequired} req
                        </span>
                      ) : uni.essaysOptional > 0 ? (
                        <span className="text-xs text-amber-600 dark:text-amber-400">
                          {uni.essaysOptional} opt
                        </span>
                      ) : (
                        <span className="text-xs text-emerald-600 dark:text-emerald-400">None</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/universities/${uni.slug}`}
                        className="text-xs text-primary hover:underline"
                      >
                        Details →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
