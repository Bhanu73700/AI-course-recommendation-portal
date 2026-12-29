
"use client";

import * as React from "react";
import { Bot, Sparkles, MessageCircle } from "lucide-react";
import { ChatPanel } from "@/components/assistant/ChatPanel";
import { Badge } from "@/components/ui/badge";

export default function AssistantPage() {
  return (
    <div className="mx-auto flex h-[calc(100vh-140px)] max-w-5xl flex-col gap-5">
      {/* Page Header */}
      <header className="flex flex-col gap-3 border-b border-border/80 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-accent/20 bg-accent-soft text-accent">
              <Bot className="h-5 w-5" />
            </div>

            <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              AI Learning Assistant
            </h1>

            <Badge variant="accent" className="gap-1 text-[10px]">
              <Sparkles className="h-3 w-3" />
              AI Powered
            </Badge>
          </div>

          <p className="max-w-2xl text-xs leading-relaxed text-muted sm:text-sm">
            Your personal learning companion. Get course recommendations,
            explore career paths, understand skills, and create learning plans.
          </p>
        </div>

        <div className="inline-flex w-fit flex-shrink-0 items-center gap-2 rounded-full border border-border bg-surface px-3 py-2 text-xs text-muted">
          <MessageCircle className="h-3.5 w-3.5 text-accent" />
          <span>Personalized learning support</span>
        </div>
      </header>

      {/* Chat Interface */}
      <main className="min-h-0 flex-1">
        <ChatPanel />
      </main>
    </div>
  );
}
