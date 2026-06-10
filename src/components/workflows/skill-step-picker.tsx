"use client";

import { useState } from "react";
import { GripVertical, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SKILL_REGISTRY } from "@/lib/skills/registry";
import { AGENT_CONFIGS } from "@/types/agent";

interface SkillStepPickerProps {
  selectedSlugs: string[];
  onChange: (slugs: string[]) => void;
  excludeSlugs?: string[];
  className?: string;
}

export function SkillStepPicker({
  selectedSlugs,
  onChange,
  excludeSlugs = [],
  className,
}: SkillStepPickerProps) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  function toggleSkill(slug: string) {
    if (selectedSlugs.includes(slug)) {
      onChange(selectedSlugs.filter((item) => item !== slug));
      return;
    }
    onChange([...selectedSlugs, slug]);
  }

  function removeSkill(slug: string) {
    onChange(selectedSlugs.filter((item) => item !== slug));
  }

  function handleDrop(targetIndex: number) {
    if (dragIndex === null || dragIndex === targetIndex) return;
    const next = [...selectedSlugs];
    const [moved] = next.splice(dragIndex, 1);
    next.splice(targetIndex, 0, moved);
    onChange(next);
    setDragIndex(null);
  }

  const availableSkills = SKILL_REGISTRY.filter(
    (skill) =>
      !selectedSlugs.includes(skill.slug) && !excludeSlugs.includes(skill.slug)
  );

  return (
    <div className={cn("space-y-4", className)}>
      {selectedSlugs.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium">已选步骤（可拖拽排序）</p>
          <ul className="space-y-2">
            {selectedSlugs.map((slug, index) => {
              const skill = SKILL_REGISTRY.find((item) => item.slug === slug);
              if (!skill) return null;
              const agent = AGENT_CONFIGS[skill.agent];
              return (
                <li
                  key={slug}
                  draggable
                  onDragStart={() => setDragIndex(index)}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={() => handleDrop(index)}
                  className="flex items-center gap-2 rounded-lg border bg-background p-3"
                >
                  <GripVertical className="h-4 w-4 shrink-0 cursor-grab text-muted-foreground" />
                  <span className="text-sm font-medium text-muted-foreground">
                    {index + 1}.
                  </span>
                  <span className="text-lg">{skill.icon}</span>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium">{skill.name}</div>
                    <div className="truncate text-xs text-muted-foreground">
                      {agent.displayName}
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeSkill(slug)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div className="space-y-2">
        <p className="text-sm font-medium">添加 Skill</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {availableSkills.map((skill) => {
            const agent = AGENT_CONFIGS[skill.agent];
            return (
              <button
                key={skill.slug}
                type="button"
                onClick={() => toggleSkill(skill.slug)}
                className="flex items-start gap-3 rounded-lg border p-3 text-left transition-colors hover:border-primary hover:bg-primary/5"
              >
                <span className="text-xl">{skill.icon}</span>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium">{skill.name}</div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    {skill.description}
                  </div>
                  <Badge variant="secondary" className="mt-2 text-xs">
                    {agent.displayName}
                  </Badge>
                </div>
              </button>
            );
          })}
        </div>
        {availableSkills.length === 0 && (
          <p className="text-sm text-muted-foreground">所有 Skill 已添加</p>
        )}
      </div>
    </div>
  );
}

export function useFullWorkflowSlugs() {
  return [
    "brainstorming",
    "write-a-prd",
    "requirement-review",
    "writing-plans",
    "ab-test-setup",
    "analytics-tracking",
  ];
}
