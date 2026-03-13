'use client';

import { useState } from 'react';
import { trpc } from '@/lib/trpc/client';
import {
  ToggleLeft,
  ToggleRight,
  Plus,
  Trash2,
  AlertTriangle,
  Loader2,
  Flag,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';

type UserRole = 'student' | 'parent' | 'admin';
const ALL_ROLES: UserRole[] = ['student', 'parent', 'admin'];

function RoleBadge({ role }: { role: string }) {
  const colors: Record<string, string> = {
    student: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    parent: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
    admin: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium',
        colors[role] ?? 'bg-gray-100 text-gray-700',
      )}
    >
      {role}
    </span>
  );
}

function CreateFlagForm({ onClose }: { onClose: () => void }) {
  const [key, setKey] = useState('');
  const [description, setDescription] = useState('');
  const [enabled, setEnabled] = useState(false);
  const [selectedRoles, setSelectedRoles] = useState<UserRole[]>([]);
  const [allRoles, setAllRoles] = useState(true);

  const utils = trpc.useUtils();
  const createMutation = trpc.featureFlag.create.useMutation({
    onSuccess: () => {
      utils.featureFlag.listAll.invalidate();
      utils.featureFlag.list.invalidate();
      onClose();
    },
  });

  function toggleRole(role: UserRole) {
    setSelectedRoles((prev) =>
      prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role],
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    createMutation.mutate({
      key,
      description,
      enabled,
      roles: allRoles ? null : selectedRoles,
    });
  }

  return (
    <div className="rounded-xl border bg-card p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-semibold">New Feature Flag</h3>
        <button onClick={onClose} className="rounded-md p-1 hover:bg-muted">
          <X className="h-4 w-4" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="ff-key" className="mb-1 block text-sm font-medium">
            Key
          </label>
          <input
            id="ff-key"
            type="text"
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder="e.g. ai_chat_v2"
            pattern="^[a-z][a-z0-9_]*$"
            required
            className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/50"
          />
          <p className="mt-1 text-xs text-muted-foreground">Lowercase snake_case only</p>
        </div>

        <div>
          <label htmlFor="ff-desc" className="mb-1 block text-sm font-medium">
            Description
          </label>
          <input
            id="ff-desc"
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What this flag controls..."
            className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/50"
          />
        </div>

        <div className="flex items-center gap-3">
          <label className="text-sm font-medium">Enabled</label>
          <button
            type="button"
            onClick={() => setEnabled(!enabled)}
            className="text-muted-foreground hover:text-foreground"
          >
            {enabled ? (
              <ToggleRight className="h-6 w-6 text-emerald-500" />
            ) : (
              <ToggleLeft className="h-6 w-6" />
            )}
          </button>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">Target Roles</label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setAllRoles(true);
                setSelectedRoles([]);
              }}
              className={cn(
                'rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
                allRoles
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:text-foreground',
              )}
            >
              All Roles
            </button>
            {ALL_ROLES.map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => {
                  setAllRoles(false);
                  toggleRole(role);
                }}
                className={cn(
                  'rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
                  !allRoles && selectedRoles.includes(role)
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground hover:text-foreground',
                )}
              >
                {role}
              </button>
            ))}
          </div>
        </div>

        {createMutation.error && (
          <div className="flex items-center gap-2 rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/30 dark:text-red-400">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <p>{createMutation.error.message}</p>
          </div>
        )}

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-muted"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={createMutation.isPending || !key}
            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            {createMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            Create
          </button>
        </div>
      </form>
    </div>
  );
}

export default function FeatureFlagsPage() {
  const [showCreate, setShowCreate] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const { data: flags, isLoading, error } = trpc.featureFlag.listAll.useQuery();
  const utils = trpc.useUtils();

  const updateMutation = trpc.featureFlag.update.useMutation({
    onSuccess: () => {
      utils.featureFlag.listAll.invalidate();
      utils.featureFlag.list.invalidate();
    },
  });

  const deleteMutation = trpc.featureFlag.delete.useMutation({
    onSuccess: () => {
      utils.featureFlag.listAll.invalidate();
      utils.featureFlag.list.invalidate();
      setDeleteConfirm(null);
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Feature Flags</h1>
          <p className="mt-1 text-muted-foreground">
            Toggle features on or off at runtime without redeploying.
          </p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          New Flag
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/30 dark:text-red-400">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <p>Error loading flags: {error.message}</p>
        </div>
      )}

      {showCreate && <CreateFlagForm onClose={() => setShowCreate(false)} />}

      {flags && flags.length === 0 && !showCreate && (
        <div className="rounded-xl border bg-card p-12 text-center shadow-sm">
          <Flag className="mx-auto h-12 w-12 text-muted-foreground/40" />
          <h3 className="mt-4 text-lg font-semibold">No feature flags yet</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Create your first flag to start toggling features.
          </p>
        </div>
      )}

      {flags && flags.length > 0 && (
        <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Flag</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                    Description
                  </th>
                  <th className="px-4 py-3 text-center font-medium text-muted-foreground">
                    Status
                  </th>
                  <th className="px-4 py-3 text-center font-medium text-muted-foreground">
                    Target Roles
                  </th>
                  <th className="px-4 py-3 text-center font-medium text-muted-foreground">
                    Updated
                  </th>
                  <th className="px-4 py-3 text-center font-medium text-muted-foreground" />
                </tr>
              </thead>
              <tbody className="divide-y">
                {flags.map((flag) => (
                  <tr key={flag.id} className="transition-colors hover:bg-muted/30">
                    <td className="px-4 py-3">
                      <code className="rounded bg-muted px-1.5 py-0.5 text-xs font-semibold">
                        {flag.key}
                      </code>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {flag.description || (
                        <span className="italic text-muted-foreground/50">No description</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() =>
                          updateMutation.mutate({ id: flag.id, enabled: !flag.enabled })
                        }
                        disabled={updateMutation.isPending}
                        className="inline-flex items-center gap-1.5 hover:opacity-80"
                        title={flag.enabled ? 'Click to disable' : 'Click to enable'}
                      >
                        {flag.enabled ? (
                          <>
                            <ToggleRight className="h-5 w-5 text-emerald-500" />
                            <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                              ON
                            </span>
                          </>
                        ) : (
                          <>
                            <ToggleLeft className="h-5 w-5 text-muted-foreground" />
                            <span className="text-xs font-medium text-muted-foreground">OFF</span>
                          </>
                        )}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-center">
                      {!flag.roles || flag.roles.length === 0 ? (
                        <span className="text-xs text-muted-foreground">All</span>
                      ) : (
                        <div className="flex flex-wrap justify-center gap-1">
                          {flag.roles.map((role) => (
                            <RoleBadge key={role} role={role} />
                          ))}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center text-xs text-muted-foreground">
                      {new Date(flag.updated_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {deleteConfirm === flag.id ? (
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => deleteMutation.mutate({ id: flag.id })}
                            disabled={deleteMutation.isPending}
                            className="rounded px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                          >
                            {deleteMutation.isPending ? 'Deleting...' : 'Confirm'}
                          </button>
                          <button
                            onClick={() => setDeleteConfirm(null)}
                            className="rounded px-2 py-1 text-xs text-muted-foreground hover:bg-muted"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setDeleteConfirm(flag.id)}
                          className="rounded p-1 text-muted-foreground hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30"
                          title="Delete flag"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
