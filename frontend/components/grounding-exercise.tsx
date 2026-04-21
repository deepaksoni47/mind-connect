"use client";

import { useState } from "react";
import { X, Anchor, Check } from "lucide-react";

interface GroundingExerciseProps {
  onClose: () => void;
}

type Step = 0 | 1 | 2 | 3 | 4 | 5 | 6;

const STEPS = [
  {
    number: 5,
    sense: "See",
    prompt: "Name 5 things you can see around you",
    description: "Look around and notice the details",
    icon: "👁️",
  },
  {
    number: 4,
    sense: "Touch",
    prompt: "Name 4 things you can touch",
    description: "Feel the textures around you",
    icon: "✋",
  },
  {
    number: 3,
    sense: "Hear",
    prompt: "Name 3 things you can hear",
    description: "Listen to the sounds near and far",
    icon: "👂",
  },
  {
    number: 2,
    sense: "Smell",
    prompt: "Name 2 things you can smell",
    description: "Notice any scents in the air",
    icon: "👃",
  },
  {
    number: 1,
    sense: "Taste",
    prompt: "Name 1 thing you can taste",
    description: "Focus on any taste in your mouth",
    icon: "👅",
  },
];

export function GroundingExercise({ onClose }: GroundingExerciseProps) {
  const [currentStep, setCurrentStep] = useState<Step>(0);
  const [inputs, setInputs] = useState<string[][]>([[], [], [], [], []]);
  const [currentInput, setCurrentInput] = useState("");

  const isStartScreen = currentStep === 0;
  const isCompleteScreen = currentStep === 6;
  const activeStepIndex = currentStep - 1;
  const activeStep = STEPS[activeStepIndex];

  const handleStart = () => {
    setCurrentStep(1);
  };

  const handleAddItem = () => {
    if (!currentInput.trim()) return;
    if (inputs[activeStepIndex].length >= activeStep.number) return;

    const newInputs = [...inputs];
    newInputs[activeStepIndex] = [
      ...newInputs[activeStepIndex],
      currentInput.trim(),
    ];
    setInputs(newInputs);
    setCurrentInput("");
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleAddItem();
    }
  };

  const handleNext = () => {
    if (currentStep < 6) {
      setCurrentStep((currentStep + 1) as Step);
      setCurrentInput("");
    }
  };

  const handleSkip = () => {
    handleNext();
  };

  const canProceed = () => {
    return (
      inputs[activeStepIndex].length >= activeStep.number ||
      inputs[activeStepIndex].length > 0
    );
  };

  const handleRemoveItem = (index: number) => {
    const newInputs = [...inputs];
    newInputs[activeStepIndex] = newInputs[activeStepIndex].filter(
      (_, i) => i !== index,
    );
    setInputs(newInputs);
  };

  const totalItems = inputs.reduce((sum, arr) => sum + arr.length, 0);

  return (
    <div className="fixed inset-0 bg-background z-50 flex flex-col">
      {/* Soft background shapes */}
      <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-primary/10 blur-2xl" />
      <div className="absolute -bottom-32 -right-20 w-80 h-80 rounded-full bg-accent/10 blur-2xl" />

      {/* Header */}
      <div className="px-4 md:px-6 lg:px-8 pt-8 pb-6 flex items-center justify-between relative z-10">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-full bg-primary/10">
            <Anchor size={20} className="text-primary" />
          </div>
          <h1 className="text-xl font-semibold text-foreground">
            5-4-3-2-1 Grounding
          </h1>
        </div>
        <button
          onClick={onClose}
          className="p-2 rounded-full bg-card border border-border hover:bg-muted transition-colors"
          aria-label="Close"
        >
          <X size={22} className="text-foreground" />
        </button>
      </div>

      {/* Progress Bar */}
      {!isStartScreen && !isCompleteScreen && (
        <div className="px-4 md:px-6 lg:px-8 pb-4 relative z-10">
          <div className="max-w-3xl mx-auto">
            <div className="flex gap-2">
              {STEPS.map((_, idx) => (
                <div
                  key={idx}
                  className={`h-2 flex-1 rounded-full transition-colors ${
                    idx < activeStepIndex
                      ? "bg-primary"
                      : idx === activeStepIndex
                        ? "bg-primary/50"
                        : "bg-muted"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 pb-28 relative z-10 overflow-y-auto">
        {/* Start Screen */}
        {isStartScreen && (
          <div className="w-full max-w-3xl flex flex-col items-center gap-8 text-center">
            <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center">
              <Anchor size={40} className="text-primary" />
            </div>

            <div className="space-y-4">
              <h2 className="text-3xl md:text-4xl font-semibold text-foreground">
                Ground Yourself
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl">
                The 5-4-3-2-1 technique helps you stay present by engaging all
                your senses. Take your time with each step.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 w-full max-w-2xl pt-4">
              {STEPS.map((step, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-card border border-border text-center"
                >
                  <div className="text-3xl mb-2">{step.icon}</div>
                  <div className="text-sm font-medium text-foreground">
                    {step.number} · {step.sense}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Active Step */}
        {!isStartScreen && !isCompleteScreen && activeStep && (
          <div className="w-full max-w-3xl flex flex-col items-center gap-8">
            <div className="text-center space-y-4">
              <div className="text-6xl mb-4">{activeStep.icon}</div>
              <div className="space-y-2">
                <div className="text-sm text-muted-foreground">
                  Step {currentStep} of 5
                </div>
                <h2 className="text-3xl md:text-4xl font-semibold text-foreground">
                  {activeStep.prompt}
                </h2>
                <p className="text-lg text-muted-foreground">
                  {activeStep.description}
                </p>
              </div>
            </div>

            {/* Input Area */}
            <div className="w-full space-y-4">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={currentInput}
                  onChange={(e) => setCurrentInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder={`What can you ${activeStep.sense.toLowerCase()}?`}
                  className="flex-1 px-4 py-3 rounded-xl bg-card border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  maxLength={100}
                />
                <button
                  onClick={handleAddItem}
                  disabled={!currentInput.trim() || inputs[activeStepIndex].length >= activeStep.number}
                  className="px-6 py-3 rounded-xl bg-primary text-primary-foreground font-medium hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Add
                </button>
              </div>

              {/* Items List */}
              <div className="space-y-2">
                {inputs[activeStepIndex].map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl bg-primary/5 border border-primary/20"
                  >
                    <Check size={18} className="text-primary flex-shrink-0" />
                    <span className="flex-1 text-foreground">{item}</span>
                    <button
                      onClick={() => handleRemoveItem(idx)}
                      className="p-1 hover:bg-muted/50 rounded transition-colors"
                      aria-label="Remove"
                    >
                      <X size={16} className="text-muted-foreground" />
                    </button>
                  </div>
                ))}

                {inputs[activeStepIndex].length === 0 && (
                  <div className="text-center py-8 text-muted-foreground text-sm">
                    Add at least one item to continue
                  </div>
                )}
              </div>

              {/* Progress indicator */}
              <div className="text-center text-sm text-muted-foreground">
                {inputs[activeStepIndex].length} of {activeStep.number} items
                {inputs[activeStepIndex].length >= activeStep.number && " ✓"}
              </div>
            </div>
          </div>
        )}

        {/* Complete Screen */}
        {isCompleteScreen && (
          <div className="w-full max-w-3xl flex flex-col items-center gap-8 text-center">
            <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center">
              <Check size={40} className="text-primary" />
            </div>

            <div className="space-y-4">
              <h2 className="text-3xl md:text-4xl font-semibold text-foreground">
                You're Grounded
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl">
                Great work! You identified {totalItems} things using all five
                senses. This helps you stay present and connected to your
                surroundings.
              </p>
            </div>

            {/* Summary */}
            <div className="w-full max-w-2xl space-y-3">
              {STEPS.map(
                (step, idx) =>
                  inputs[idx].length > 0 && (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-card border border-border text-left"
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-2xl">{step.icon}</span>
                        <span className="font-semibold text-foreground">
                          {step.sense}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          ({inputs[idx].length})
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {inputs[idx].map((item, itemIdx) => (
                          <span
                            key={itemIdx}
                            className="px-3 py-1 rounded-full bg-primary/10 text-sm text-foreground"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  ),
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Actions */}
      <div className="px-4 md:px-6 lg:px-8 pb-8 relative z-10">
        <div className="max-w-3xl mx-auto">
          {isStartScreen && (
            <button
              onClick={handleStart}
              className="w-full py-4 px-6 rounded-full bg-primary text-primary-foreground font-semibold text-lg hover:opacity-90 transition-opacity shadow-md"
            >
              Start Exercise
            </button>
          )}

          {!isStartScreen && !isCompleteScreen && (
            <div className="flex gap-3">
              <button
                onClick={handleSkip}
                className="flex-1 py-4 px-6 rounded-full bg-muted text-foreground font-semibold text-lg hover:bg-muted/80 transition-colors"
              >
                Skip
              </button>
              <button
                onClick={handleNext}
                disabled={!canProceed()}
                className="flex-1 py-4 px-6 rounded-full bg-primary text-primary-foreground font-semibold text-lg hover:opacity-90 transition-opacity shadow-md disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {currentStep === 5 ? "Complete" : "Next"}
              </button>
            </div>
          )}

          {isCompleteScreen && (
            <div className="space-y-3">
              <button
                onClick={() => {
                  setCurrentStep(1);
                  setInputs([[], [], [], [], []]);
                  setCurrentInput("");
                }}
                className="w-full py-4 px-6 rounded-full bg-primary text-primary-foreground font-semibold text-lg hover:opacity-90 transition-opacity shadow-md"
              >
                Do Another Round
              </button>
              <button
                onClick={onClose}
                className="w-full py-4 px-6 rounded-full bg-muted text-foreground font-semibold text-lg hover:bg-muted/80 transition-colors"
              >
                Finish
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
