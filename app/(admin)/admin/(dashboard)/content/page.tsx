"use client";

import { useMemo, useState } from "react";
import { FileText, LayoutTemplate, Megaphone, Pencil, Save, Star, Users } from "lucide-react";
import { useAdminStore } from "@/lib/admin/store";
import { useToast } from "@/lib/store";
import { PageHeader, AdminStatusBadge } from "@/components/admin/shared";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { EmptyState } from "@/components/shared/empty-state";
import { formatDayLabel, cn } from "@/lib/utils";
import type { ContentSection } from "@/types/admin";

const typeIcons = {
  hero: LayoutTemplate,
  banner: Megaphone,
  featured_providers: Users,
  featured_categories: Star,
  static_page: FileText,
  faq: FileText,
};

const typeLabels: Record<ContentSection["type"], string> = {
  hero: "Hero banner",
  banner: "Promo banner",
  featured_providers: "Featured providers",
  featured_categories: "Featured categories",
  static_page: "Static page",
  faq: "FAQ",
};

const typeFilters = [
  { key: "all", label: "All sections" },
  { key: "hero", label: "Hero" },
  { key: "banner", label: "Banners" },
  { key: "featured_providers", label: "Featured providers" },
  { key: "featured_categories", label: "Featured categories" },
  { key: "static_page", label: "Static pages" },
  { key: "faq", label: "FAQ" },
] as const;

export default function AdminContentPage() {
  const { contentSections, updateContentSection } = useAdminStore();
  const { toast } = useToast();
  const [filter, setFilter] = useState<(typeof typeFilters)[number]["key"]>("all");
  const [editing, setEditing] = useState<ContentSection | null>(null);
  const [draft, setDraft] = useState({ title: "", content: "", status: "draft" as ContentSection["status"] });

  const filtered = useMemo(
    () => contentSections.filter((s) => filter === "all" || s.type === filter),
    [contentSections, filter]
  );

  const openEdit = (s: ContentSection) => {
    setEditing(s);
    setDraft({ title: s.title, content: s.content, status: s.status });
  };

  const save = () => {
    if (!editing) return;
    if (!draft.title.trim() || !draft.content.trim()) {
      toast("Title and content are required", "error");
      return;
    }
    updateContentSection(editing.id, {
      title: draft.title.trim(),
      content: draft.content,
      status: draft.status,
      updatedAt: new Date().toISOString().slice(0, 10),
    });
    toast("Content saved", "success");
    setEditing(null);
  };

  const togglePublish = (s: ContentSection) => {
    updateContentSection(s.id, {
      status: s.status === "published" ? "draft" : "published",
      updatedAt: new Date().toISOString().slice(0, 10),
    });
    toast(s.status === "published" ? "Unpublished" : "Published", "success");
  };

  return (
    <div>
      <PageHeader title="Content management" subtitle="Homepage sections, banners and static pages" />

      <div className="mb-5 flex gap-1.5 overflow-x-auto rounded-xl bg-muted p-1.5">
        {typeFilters.map((t) => (
          <button
            key={t.key}
            onClick={() => setFilter(t.key)}
            className={cn(
              "shrink-0 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors",
              filter === t.key ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500 hover:text-zinc-800"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-3">
          {filtered.length === 0 ? (
            <EmptyState icon={<FileText className="h-10 w-10" />} title="No content sections" />
          ) : (
            filtered.map((s) => {
              const Icon = typeIcons[s.type];
              return (
                <Card
                  key={s.id}
                  className={cn("cursor-pointer p-4 transition-shadow hover:shadow-md", editing?.id === s.id && "ring-2 ring-zinc-900")}
                  onClick={() => openEdit(s)}
                >
                  <div className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted text-zinc-500">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate font-medium text-zinc-900">{s.title}</p>
                        <AdminStatusBadge status={s.status} className="px-2 py-0 text-[10px]" />
                      </div>
                      <p className="mt-0.5 line-clamp-2 text-xs text-zinc-500">{s.content}</p>
                      <p className="mt-1.5 text-[10px] text-zinc-400">
                        {typeLabels[s.type]} · Updated {formatDayLabel(s.updatedAt)}
                      </p>
                    </div>
                    <Pencil className="h-4 w-4 shrink-0 text-zinc-300" />
                  </div>
                </Card>
              );
            })
          )}
        </div>

        <div>
          {editing ? (
            <Card className="sticky top-24 p-5">
              <h2 className="mb-4 font-semibold text-zinc-900">Edit section</h2>
              <div className="space-y-4">
                <div>
                  <Label>Title</Label>
                  <Input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
                </div>
                <div>
                  <Label>Type</Label>
                  <Input value={typeLabels[editing.type]} disabled className="bg-muted" />
                </div>
                <div>
                  <Label>Content</Label>
                  <Textarea
                    value={draft.content}
                    onChange={(e) => setDraft({ ...draft, content: e.target.value })}
                    className="min-h-48 font-mono text-xs"
                  />
                </div>
                <div>
                  <Label>Status</Label>
                  <Select value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value as ContentSection["status"] })}>
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </Select>
                </div>
              </div>
              <div className="mt-5 flex gap-2">
                <Button onClick={save}><Save className="h-4 w-4" /> Save changes</Button>
                <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
              </div>
              <Button
                size="sm"
                variant="ghost"
                className="mt-2 w-full"
                onClick={() => { togglePublish(editing); setEditing({ ...editing, status: editing.status === "published" ? "draft" : "published" }); }}
              >
                {editing.status === "published" ? "Unpublish section" : "Publish section"}
              </Button>
            </Card>
          ) : (
            <Card className="flex h-full min-h-64 items-center justify-center p-8 text-center">
              <div>
                <FileText className="mx-auto h-10 w-10 text-zinc-300" />
                <p className="mt-3 text-sm text-zinc-400">Select a content section to edit</p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
