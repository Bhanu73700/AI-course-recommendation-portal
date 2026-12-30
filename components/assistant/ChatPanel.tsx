"use client";

import * as React from "react";
import Link from "next/link";
import {
  Send,
  Trash2,
  Bot,
  User,
  Sparkles,
  ExternalLink,
  BookOpen,
  Target,
  GraduationCap,
  ArrowUpRight,
  LoaderCircle,
  X,
} from "lucide-react";

import { useAppStore } from "@/store/useAppStore";
import { getAssistantReply } from "@/lib/assistant";
import { COURSES } from "@/data/courses";
import { ROLES, getRoleById } from "@/data/roles";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ChatMessage, Course } from "@/types";

const STARTER_PROMPTS = [
  {
    icon: Target,
    title: "Explore career paths",
    prompt: "Help me choose the right tech career path based on my skills.",
  },
  {
    icon: BookOpen,
    title: "Find courses",
    prompt: "Recommend courses to improve my development skills.",
  },
  {
    icon: GraduationCap,
    title: "Build a study plan",
    prompt: "Create a practical 4-week learning roadmap for me.",
  },
];

function createChatMessage(
  sender: ChatMessage["sender"],
  text: string,
  extra: Pick<ChatMessage, "suggestedCourses" | "quickReplies"> = {},
): ChatMessage {
  const now = new Date();

  return {
    ...extra,
    id: `${sender}-${now.getTime()}-${Math.random().toString(36).slice(2)}`,
    sender,
    text,
    timestamp: now.toISOString(),
  };
}

interface ChatPanelProps {
  isFloating?: boolean;
  onClose?: () => void;
}

export function ChatPanel({ isFloating = false, onClose }: ChatPanelProps) {
  const {
    chatHistory,
    addChatMessage,
    clearChat,
    assessment,
    knownSkills,
    track,
  } = useAppStore();

  const [input, setInput] = React.useState("");
  const [isTyping, setIsTyping] = React.useState(false);
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const activeRole = assessment?.careerGoal
    ? getRoleById(assessment.careerGoal) ||
      ROLES.find((r) => r.track === track) ||
      ROLES[0]
    : ROLES.find((r) => r.track === track) || ROLES[0];

  React.useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, isTyping]);

  const handleSend = async (messageText?: string) => {
    const textToSend = (messageText || input).trim();

    if (!textToSend || isTyping) return;

    setInput("");

    const userMsg = createChatMessage("user", textToSend);
    addChatMessage(userMsg);
    setIsTyping(true);

    try {
      let assistantResponse: {
        text: string;
        suggestedCourses?: Course[];
        quickReplies?: string[];
      };

      try {
        const apiResponse = await fetch("/api/assistant", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            message: textToSend,
            history: chatHistory.slice(-12).map((msg) => ({
              role: msg.sender,
              content: msg.text,
            })),
            assessment,
            knownSkills,
          }),
        });

        const data = await apiResponse.json();

        if (
          !apiResponse.ok ||
          data.success !== true ||
          typeof data.message !== "string" ||
          !Array.isArray(data.suggestedCourses) ||
          !Array.isArray(data.quickReplies)
        ) {
          throw new Error("AI assistant request failed");
        }

        assistantResponse = {
          text: data.message,
          suggestedCourses: data.suggestedCourses as Course[],
          quickReplies: data.quickReplies as string[],
        };
      } catch {
        assistantResponse = await getAssistantReply(textToSend, {
          assessment,
          knownSkills,
          role: activeRole,
          allCourses: COURSES,
        });
      }

      addChatMessage(
        createChatMessage("assistant", assistantResponse.text, {
          suggestedCourses: assistantResponse.suggestedCourses,
          quickReplies: assistantResponse.quickReplies,
        }),
      );
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div
      className={`flex flex-col h-full min-h-0 bg-background border border-border rounded-2xl overflow-hidden ${
        isFloating ? "shadow-2xl" : "shadow-sm"
      }`}
    >
      <header className="flex items-center justify-between px-4 sm:px-5 py-3 border-b border-border bg-surface/95">
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative flex-shrink-0">
            <div className="h-10 w-10 rounded-xl bg-accent-soft text-accent flex items-center justify-center border border-accent/20">
              <Bot className="h-5 w-5" />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-emerald-500 border-2 border-surface" />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-semibold text-sm text-foreground">
                CourseAI Assistant
              </h2>
              <Badge
                variant="accent"
                className="text-[10px] py-0.5 px-2 font-medium"
              >
                <Sparkles className="h-2.5 w-2.5 mr-1" />
                AI Powered
              </Badge>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            type="button"
            onClick={clearChat}
            disabled={chatHistory.length === 0 || isTyping}
            title="Clear conversation"
            aria-label="Clear conversation"
            className="h-9 w-9 inline-flex items-center justify-center rounded-xl
      border border-border bg-background text-muted
      hover:text-danger hover:border-danger/30 hover:bg-danger/5
      transition-all duration-200
      disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Trash2 className="h-4 w-4" />
          </button>

          {isFloating && onClose && (
            <button
              type="button"
              onClick={onClose}
              title="Close assistant"
              aria-label="Close assistant"
              className="h-9 w-9 inline-flex items-center justify-center rounded-xl
        border border-border bg-background text-muted
        hover:text-foreground hover:border-accent/40 hover:bg-accent-soft
        transition-all duration-200"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 min-h-0 overflow-y-auto scroll-smooth">
        <div className="max-w-4xl mx-auto w-full px-2 sm:px-3 py-6 sm:py-8 space-y-3">
          {chatHistory.length === 0 && (
            <div className="min-h-[420px] flex flex-col justify-center items-center text-center py-8">
              <div className="h-16 w-16 rounded-2xl bg-accent-soft border border-accent/20 flex items-center justify-center mb-5">
                <Sparkles className="h-8 w-8 text-accent" />
              </div>

              <Badge variant="accent" className="mb-4">
                Your AI learning companion
              </Badge>

              <h3 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
                What would you like to
                <span className="block text-accent mt-1">learn today?</span>
              </h3>

              <p className="text-sm text-muted max-w-md mt-3 leading-relaxed">
                Get personalized course recommendations, explore career
                opportunities, identify skill gaps and build a learning roadmap
                tailored to your goals.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full mt-9">
                {STARTER_PROMPTS.map((item) => {
                  const Icon = item.icon;

                  return (
                    <button
                      key={item.title}
                      onClick={() => handleSend(item.prompt)}
                      disabled={isTyping}
                      className="group text-left p-4 rounded-xl border border-border bg-surface hover:border-accent/50 hover:bg-accent-soft/30 transition-all duration-200"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <Icon className="h-5 w-5 text-accent" />
                        <ArrowUpRight className="h-4 w-4 text-muted group-hover:text-accent transition-colors" />
                      </div>
                      <p className="text-sm font-semibold text-foreground">
                        {item.title}
                      </p>
                      <p className="text-xs text-muted mt-1 leading-relaxed">
                        {item.prompt}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {chatHistory.map((msg) => {
            const isUser = msg.sender === "user";

            return (
              <div
                key={msg.id}
                className={`flex gap-3 ${
                  isUser ? "justify-end" : "justify-start"
                }`}
              >
                {!isUser && (
                  <div className="h-8 w-8 rounded-xl bg-accent-soft text-accent border border-accent/20 flex items-center justify-center flex-shrink-0 mt-1">
                    <Bot className="h-4 w-4" />
                  </div>
                )}

                <div
                  className={`max-w-[88%] sm:max-w-[78%] min-w-0 ${
                    isUser ? "items-end" : "items-start"
                  } flex flex-col`}
                >
                  <div
                    className={`px-3 py-2 rounded-2xl text-sm leading-5 whitespace-pre-wrap break-words ${
                      isUser
                        ? "bg-accent text-background rounded-tr-sm"
                        : "bg-surface border border-border text-foreground rounded-tl-sm shadow-sm"
                    }`}
                  >
                    {msg.text}
                  </div>

                  {msg.suggestedCourses && msg.suggestedCourses.length > 0 && (
                    <div className="w-full mt-4 space-y-3">
                      <div className="flex items-center gap-2">
                        <BookOpen className="h-4 w-4 text-accent" />
                        <h4 className="text-xs font-semibold text-foreground">
                          Recommended courses
                        </h4>
                        <span className="text-[10px] text-muted">
                          ({msg.suggestedCourses.length})
                        </span>
                      </div>

                      {msg.suggestedCourses.map((course: Course) => (
                        <div
                          key={course.id}
                          className="group p-3.5 rounded-xl border border-border bg-surface hover:border-accent/50 hover:shadow-md transition-all duration-200"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-foreground leading-snug">
                                {course.title}
                              </p>

                              <p className="text-xs text-muted mt-1">
                                {course.provider}
                              </p>

                              <div className="flex flex-wrap items-center gap-2 mt-3">
                                <span className="text-[10px] text-muted bg-background border border-border rounded-md px-2 py-1">
                                  {course.durationHours} hours
                                </span>

                                <span className="text-[10px] text-muted bg-background border border-border rounded-md px-2 py-1">
                                  {course.priceUSD === 0
                                    ? "Free"
                                    : `$${course.priceUSD}`}
                                </span>
                              </div>
                            </div>

                            <Link
                              href={`/courses/${course.id}`}
                              className="flex-shrink-0"
                            >
                              <Button
                                size="sm"
                                variant="secondary"
                                className="h-8 px-3 text-xs gap-1.5"
                              >
                                Explore
                                <ExternalLink className="h-3 w-3" />
                              </Button>
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {!isUser &&
                    msg.quickReplies &&
                    msg.quickReplies.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {msg.quickReplies.map((reply) => (
                          <button
                            key={reply}
                            onClick={() => handleSend(reply)}
                            disabled={isTyping}
                            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-2 text-xs text-muted hover:text-accent hover:border-accent/50 hover:bg-accent-soft/30 transition-all disabled:opacity-50"
                          >
                            <Sparkles className="h-3 w-3 text-accent" />
                            {reply}
                          </button>
                        ))}
                      </div>
                    )}
                </div>

                {isUser && (
                  <div className="h-8 w-8 rounded-xl bg-surface border border-border text-muted flex items-center justify-center flex-shrink-0 mt-1">
                    <User className="h-4 w-4" />
                  </div>
                )}
              </div>
            );
          })}

          {isTyping && (
            <div className="flex items-start gap-3">
              <div className="h-8 w-8 rounded-xl bg-accent-soft text-accent border border-accent/20 flex items-center justify-center flex-shrink-0">
                <Bot className="h-4 w-4" />
              </div>

              <div className="flex items-center gap-2 px-4 py-3 rounded-2xl rounded-tl-sm bg-surface border border-border shadow-sm">
                <LoaderCircle className="h-3.5 w-3.5 text-accent animate-spin" />
                <span className="text-xs text-muted">
                  CourseAI is thinking...
                </span>
              </div>
            </div>
          )}

          <div ref={scrollRef} />
        </div>
      </main>

      <footer className="border-t border-border bg-surface/95 px-3 sm:px-5 py-3.5">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-2 p-1.5 pl-3 rounded-xl border border-border bg-background focus-within:border-accent/60 focus-within:ring-2 focus-within:ring-accent/10 transition-all">
            <Input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask anything about skills, careers or courses..."
              className="flex-1 h-10 text-sm bg-transparent border-0 shadow-none focus-visible:ring-0 px-0"
              disabled={isTyping}
            />

            <Button
              size="sm"
              onClick={() => handleSend()}
              disabled={!input.trim() || isTyping}
              className="h-10 w-10 rounded-lg p-0 flex-shrink-0"
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>

          <p className="text-center text-[9px] text-muted mt-2">
            CourseAI can make mistakes. Verify important learning and career
            decisions.
          </p>
        </div>
      </footer>
    </div>
  );
}
