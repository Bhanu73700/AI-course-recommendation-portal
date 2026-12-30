
"use client";

import * as React from "react";
import { MessageSquare } from "lucide-react";
import { ChatPanel } from "./ChatPanel";
import { Button } from "@/components/ui/button";

export function FloatingAssistant() {
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <div className="fixed bottom-[5.75rem] right-4 z-40 no-print sm:bottom-6 sm:right-6">
      {isOpen ? (
        <div className="relative flex h-[520px] max-h-[75vh] w-[calc(100vw-2rem)] max-w-[360px] flex-col shadow-2xl animate-in fade-in zoom-in-95 duration-150 sm:h-[520px] sm:max-h-[80vh] sm:w-[420px]">
          <ChatPanel
            isFloating={true}
            onClose={() => setIsOpen(false)}
          />
        </div>
      ) : (
        <Button
          onClick={() => setIsOpen(true)}
          className="rounded-full shadow-lg h-11 px-4 gap-2 bg-button text-button-foreground hover:bg-button-hover transition-transform hover:scale-105 active:scale-95"
          aria-label="Open AI Learning Assistant"
        >
          <MessageSquare className="h-4 w-4" />
          <span className="text-xs font-medium">Ask Assistant</span>
          <span className="h-2 w-2 rounded-full bg-button-foreground/80 animate-pulse" />
        </Button>
      )}
    </div>
  );
}
