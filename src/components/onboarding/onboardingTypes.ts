export type StepKind =
  | "hero"
  | "singleChoice"
  | "multiChoiceChips"
  | "multiChoice"
  | "text"
  | "feature"
  | "beforeAfter"
  | "congratulations"
  | "reviews";

export type ChoiceOption = {
  id: string;
  label: string;
  value: string;
};

export type OnboardingStepBase = {
  id: string;
  kind: StepKind;
  title?: string;
  description?: string;
  image?: string;
  cta?: string;
  required?: boolean;
  next?: string;
  video?: string;
};

export type SingleChoiceStep = OnboardingStepBase & {
  kind: "singleChoice";
  options: ChoiceOption[];
};

export type MultiChoiceStep = OnboardingStepBase & {
  kind: "multiChoice" | "multiChoiceChips";
  options: ChoiceOption[];
  max?: number;
};

export type TextStep = OnboardingStepBase & {
  kind: "text";
  placeholder?: string;
};

export type HeroStep = OnboardingStepBase & {
  kind: "hero";
};

export type FeatureStep = OnboardingStepBase & {
  kind: "feature";
};

export type BeforeAfterImagePair = {
  before: string;
  after: string;
};

export type BeforeAfterStep = OnboardingStepBase & {
  kind: "beforeAfter";
  imagePairs: BeforeAfterImagePair[];
};

export type CongratulationsStep = OnboardingStepBase & {
  kind: "congratulations";
};

export type Review = {
  stars: number;
  title: string;
  review: string;
  createdAt: Date;
  author: string;
};

export type ReviewsStep = OnboardingStepBase & {
  kind: "reviews";
  timeout?: number;
  reviews?: Review[];
  finalMessage?: string;
};

export type OnboardingStep =
  | SingleChoiceStep
  | MultiChoiceStep
  | TextStep
  | HeroStep
  | FeatureStep
  | BeforeAfterStep
  | CongratulationsStep
  | ReviewsStep;

export type OnboardingAnswers = Record<string, string | string[]>;
