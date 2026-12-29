import * as React from "react";

interface StepperProps {
  currentStep: number;
  totalSteps: number;
  steps: string[];
  onStepClick?: (step: number) => void;
}

export function Stepper({ currentStep, totalSteps, steps, onStepClick }: StepperProps) {
  return (
    <div className="w-full space-y-3">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Your path, in the making</p>
          <p className="mt-1 font-serif text-lg font-semibold text-foreground">{steps[currentStep]}</p>
        </div>
        <span className="shrink-0 font-mono text-xs text-muted">
          {String(currentStep + 1).padStart(2, "0")} <span className="text-border">/</span> {String(totalSteps).padStart(2, "0")}
        </span>
      </div>

      <nav aria-label="Assessment steps" className="flex items-center gap-1">
        {steps.map((label, index) => {
          const isDone = index < currentStep;
          const isCurrent = index === currentStep;

          return (
            <button
              key={label}
              type="button"
              disabled={!onStepClick || index > currentStep}
              onClick={() => onStepClick && index <= currentStep && onStepClick(index)}
              aria-label={`${label}${isDone ? ", completed" : isCurrent ? ", current step" : ", not yet available"}`}
              aria-current={isCurrent ? "step" : undefined}
              className="group min-h-8 flex-1 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 disabled:cursor-default"
            >
              <span className="sr-only">{label}</span>
              <span className={`block h-1.5 rounded-full transition-colors ${
                isDone || isCurrent ? "bg-accent" : "bg-border"
              }`} />
            </button>
          );
        })}
      </nav>
    </div>
  );
}
