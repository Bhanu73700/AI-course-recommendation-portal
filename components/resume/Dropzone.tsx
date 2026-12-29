
"use client";

import * as React from "react";
import {
  UploadCloud,
  FileText,
  AlertCircle,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface DropzoneProps {
  onAnalyze: (text: string) => void;
  isAnalyzing: boolean;
}

const SAMPLE_RESUME = `Alex Rivera
Email: alex.rivera@example.com | GitHub: github.com/alexrivera-dev | Portfolio: alexrivera.dev

OBJECTIVE
Motivated software developer looking to contribute to modern full-stack and mobile applications.

TECHNICAL SKILLS
Languages & Frameworks: JavaScript, TypeScript, React, Next.js, HTML5, CSS3, Tailwind CSS, Node.js, Express, SQL, Git.
Tools: Android Studio, Jest, Figma, Docker basics, Postman.

PROJECTS
E-Commerce Web Application (Next.js & TypeScript)
- Architected responsive online storefront utilizing Next.js App Router and Tailwind CSS, increasing mobile user engagement by 42%.
- Integrated REST API endpoints with Node.js and PostgreSQL database for real-time inventory management.
- Implemented client-side state management and automated unit tests with Jest, achieving 85% test coverage.

Android Task & Fitness Tracker (Kotlin & Compose)
- Engineered native Android application with Kotlin and Jetpack Compose utilizing MVVM architecture.
- Implemented local data caching with Room database and Coroutines, reducing offline data retrieval latency by 50%.
- Deployed signed APK to Google Play internal testing track.

EDUCATION
B.S. in Computer Science | State University (Graduated May 2024)`;

export function Dropzone({ onAnalyze, isAnalyzing }: DropzoneProps) {
  const [tab, setTab] = React.useState<"paste" | "upload">("paste");
  const [pastedText, setPastedText] = React.useState("");
  const [fileName, setFileName] = React.useState<string | null>(null);
  const [extractedText, setExtractedText] = React.useState("");
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [isExtracting, setIsExtracting] = React.useState(false);
  const [isDragOver, setIsDragOver] = React.useState(false);

  const handlePasteSubmit = () => {
    if (!pastedText.trim() || isAnalyzing) return;
    onAnalyze(pastedText.trim());
  };

  const handleLoadSample = () => {
    setPastedText(SAMPLE_RESUME);
    setTab("paste");
    setErrorMsg(null);
    onAnalyze(SAMPLE_RESUME);
  };

  const parseFile = async (file: File) => {
    setErrorMsg(null);
    setFileName(null);
    setExtractedText("");

    const ext = file.name.split(".").pop()?.toLowerCase();

    if (!["txt", "pdf", "docx"].includes(ext || "")) {
      setErrorMsg("Unsupported format. Please upload .txt, .pdf, or .docx.");
      return;
    }

    setIsExtracting(true);

    try {
      let text = "";

      if (ext === "txt") {
        text = await file.text();
      } else if (ext === "docx") {
        const arrayBuffer = await file.arrayBuffer();
        const mammoth = await import("mammoth");
        const result = await mammoth.extractRawText({ arrayBuffer });
        text = result.value;
      } else if (ext === "pdf") {
        const arrayBuffer = await file.arrayBuffer();
        const pdfjs = await import("pdfjs-dist");

        pdfjs.GlobalWorkerOptions.workerSrc =
          `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

        const loadingTask = pdfjs.getDocument({
          data: new Uint8Array(arrayBuffer),
        });

        const pdf = await loadingTask.promise;
        const pages: string[] = [];

        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const textContent = await page.getTextContent();

          const pageText = textContent.items
            .map((item) => ("str" in item ? item.str : ""))
            .join(" ");

          pages.push(pageText);
        }

        text = pages.join("\n");
      }

      if (!text.trim()) {
        throw new Error(
          "No readable text found. Scanned PDFs may require OCR.",
        );
      }

      setExtractedText(text.trim());
      setFileName(file.name);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "File parsing failed";

      setErrorMsg(msg);
      setFileName(null);
      setExtractedText("");
    } finally {
      setIsExtracting(false);
    }
  };

  const handleUploadSubmit = () => {
    if (!extractedText.trim() || isAnalyzing || isExtracting) return;
    onAnalyze(extractedText);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);

    const file = e.dataTransfer.files?.[0];

    if (file) {
      void parseFile(file);
    }
  };

  return (
    <div className="space-y-4">
      <Tabs
        value={tab}
        onValueChange={(v) => setTab(v as "paste" | "upload")}
        className="w-full"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 pb-2">
          <TabsList>
            <TabsTrigger value="paste">Paste Text</TabsTrigger>
            <TabsTrigger value="upload">
              Upload File (.pdf, .docx, .txt)
            </TabsTrigger>
          </TabsList>

          <Button
            variant="ghost"
            size="sm"
            onClick={handleLoadSample}
            disabled={isAnalyzing || isExtracting}
            className="gap-1 text-xs text-accent hover:text-accent-hover"
          >
            <Sparkles className="h-3 w-3" />
            Load Sample Resume
          </Button>
        </div>

        {/* Paste Resume */}
        <TabsContent value="paste" className="space-y-3">
          <textarea
            value={pastedText}
            onChange={(e) => setPastedText(e.target.value)}
            placeholder="Paste your resume plain text or Markdown here..."
            disabled={isAnalyzing}
            className="h-56 w-full resize-y rounded-card border border-border bg-surface p-4 font-mono text-xs leading-relaxed text-foreground focus:outline-none focus:ring-1 focus:ring-accent"
          />

          <div className="flex justify-end">
            <Button
              onClick={handlePasteSubmit}
              disabled={!pastedText.trim() || isAnalyzing}
              className="h-9 px-6 text-xs"
            >
              {isAnalyzing ? "Analyzing Resume..." : "Analyze Resume"}
            </Button>
          </div>
        </TabsContent>

        {/* Upload Resume */}
        <TabsContent value="upload" className="space-y-3">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={handleDrop}
            onClick={() =>
              document.getElementById("resume-file-input")?.click()
            }
            className={`flex cursor-pointer flex-col items-center justify-center rounded-card border-2 border-dashed bg-surface p-8 text-center transition-colors ${
              isDragOver
                ? "border-accent bg-accent-soft/30"
                : "border-border hover:border-accent/50"
            }`}
          >
            <input
              id="resume-file-input"
              type="file"
              accept=".txt,.pdf,.docx"
              className="hidden"
              disabled={isAnalyzing || isExtracting}
              onChange={(e) => {
                const file = e.target.files?.[0];

                if (file) {
                  void parseFile(file);
                }

                // Allow selecting the same file again.
                e.target.value = "";
              }}
            />

            <UploadCloud className="mb-3 h-10 w-10 text-accent" />

            <p className="text-sm font-semibold text-foreground">
              {fileName || "Drag & drop your resume here"}
            </p>

            <p className="mt-1 text-xs text-muted">
              {isExtracting
                ? "Extracting resume text..."
                : "Click to browse or drag your file here"}
            </p>

            <p className="mt-2 text-[11px] text-muted">
              Supports PDF, DOCX and TXT · Processed in your browser
            </p>
          </div>

          {/* Extraction Status */}
          {extractedText && (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-3">
              <CheckCircle2 className="h-4 w-4 flex-shrink-0 text-emerald-500" />

              <div className="min-w-0">
                <p className="text-xs font-medium text-foreground">
                  Resume ready for analysis
                </p>
                <p className="mt-0.5 text-[11px] text-muted">
                  Successfully extracted {extractedText.length.toLocaleString()} characters.
                </p>
              </div>
            </div>
          )}

          {/* Errors */}
          {errorMsg && (
            <div className="flex items-center gap-2 rounded-md border border-warning/20 bg-warning/5 p-2.5 text-xs text-warning">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Analyze Button */}
          <div className="flex justify-end">
            <Button
              onClick={handleUploadSubmit}
              disabled={!extractedText || isExtracting || isAnalyzing}
              className="h-10 gap-2 px-6 text-xs"
            >
              {isAnalyzing ? (
                "Analyzing Resume..."
              ) : (
                <>
                  <FileText className="h-4 w-4" />
                  Analyze Resume
                </>
              )}
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
