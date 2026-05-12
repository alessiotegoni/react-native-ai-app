import type {
  OnboardingAnswers,
  OnboardingStep,
} from "@/components/onboarding/onboardingTypes";

export const ONBOARDING_ANSWERS_VERSION = 1;

export const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    id: "before-after",
    kind: "beforeAfter",
    title: "AI Image Studio",
    description: "Transform any photo with AI in seconds.",
    imagePairs: [
      {
        before:
          "https://d3ynb031qx3d1.cloudfront.net/platano/before-after/avif/avatar-3d-before.avif",
        after:
          "https://d3ynb031qx3d1.cloudfront.net/platano/before-after/avif/avatar-3d-after.avif",
      },
      {
        before:
          "https://d3ynb031qx3d1.cloudfront.net/platano/before-after/avif/living-room-before-v2.avif",
        after:
          "https://d3ynb031qx3d1.cloudfront.net/platano/before-after/avif/living-room-after-v2.avif",
      },
      /* {
        before:
          "https://d3ynb031qx3d1.cloudfront.net/platano/before-after/avif/nails-before.avif",
        after:
          "https://d3ynb031qx3d1.cloudfront.net/platano/before-after/avif/nails-after.avif",
      }, */
      {
        before:
          "https://d3ynb031qx3d1.cloudfront.net/platano/before-after/avif/outfit-woman-before.avif",
        after:
          "https://d3ynb031qx3d1.cloudfront.net/platano/before-after/avif/outfit-woman-after.avif",
      },
      {
        before:
          "https://d3ynb031qx3d1.cloudfront.net/platano/before-after/avif/pet-artist-before.avif",
        after:
          "https://d3ynb031qx3d1.cloudfront.net/platano/before-after/avif/pet-artist-after.avif",
      },
      {
        before:
          "https://d3ynb031qx3d1.cloudfront.net/platano/before-after/avif/acne-before.avif",
        after:
          "https://d3ynb031qx3d1.cloudfront.net/platano/before-after/avif/acne-after.avif",
      },
      {
        before:
          "https://d3ynb031qx3d1.cloudfront.net/platano/before-after/avif/rock-album-before.avif",
        after:
          "https://d3ynb031qx3d1.cloudfront.net/platano/before-after/avif/rock-album-after.avif",
      },
      {
        before:
          "https://d3ynb031qx3d1.cloudfront.net/platano/before-after/avif/anime-before.avif",
        after:
          "https://d3ynb031qx3d1.cloudfront.net/platano/before-after/avif/anime-after.avif",
      },
      {
        before:
          "https://d3ynb031qx3d1.cloudfront.net/platano/before-after/avif/effect-before.avif",
        after:
          "https://d3ynb031qx3d1.cloudfront.net/platano/before-after/avif/effect-after.avif",
      },
      {
        before:
          "https://d3ynb031qx3d1.cloudfront.net/platano/before-after/avif/haircut-before.avif",
        after:
          "https://d3ynb031qx3d1.cloudfront.net/platano/before-after/avif/haircut-after.avif",
      },
      /* {
        before:
          "https://d3ynb031qx3d1.cloudfront.net/platano/before-after/avif/headshot-before.avif",
        after:
          "https://d3ynb031qx3d1.cloudfront.net/platano/before-after/avif/headshot-after.avif",
      }, */
      {
        before:
          "https://d3ynb031qx3d1.cloudfront.net/platano/before-after/avif/living-room-before.avif",
        after:
          "https://d3ynb031qx3d1.cloudfront.net/platano/before-after/avif/living-room-after.avif",
      },
      {
        before:
          "https://d3ynb031qx3d1.cloudfront.net/platano/before-after/avif/outfit-before.avif",
        after:
          "https://d3ynb031qx3d1.cloudfront.net/platano/before-after/avif/outfit-after.avif",
      },
      {
        before:
          "https://d3ynb031qx3d1.cloudfront.net/platano/before-after/avif/room-before.avif",
        after:
          "https://d3ynb031qx3d1.cloudfront.net/platano/before-after/avif/room-after.avif",
      },
      {
        before:
          "https://d3ynb031qx3d1.cloudfront.net/platano/before-after/avif/selfie-age-progression-before.avif",
        after:
          "https://d3ynb031qx3d1.cloudfront.net/platano/before-after/avif/selfie-age-progression-after.avif",
      },
      {
        before:
          "https://d3ynb031qx3d1.cloudfront.net/platano/before-after/avif/selfie-age-progression-before-v2.avif",
        after:
          "https://d3ynb031qx3d1.cloudfront.net/platano/before-after/avif/selfie-age-progression-after-v2.avif",
      },
      {
        before:
          "https://d3ynb031qx3d1.cloudfront.net/platano/before-after/avif/swap-gender-before.avif",
        after:
          "https://d3ynb031qx3d1.cloudfront.net/platano/before-after/avif/swap-gender-after.avif",
      },
    ],
  },
  {
    id: "user-name",
    kind: "text",
    title: "What's your name?",
    description: "We'll use this to personalize your experience.",
    required: true,
    placeholder: "Your name",
  },
  {
    id: "feature-welcome",
    kind: "feature",
    title: "Welcome",
    description: "Let's tailor your experience now.",
    image: "https://d3ynb031qx3d1.cloudfront.net/platano/app/welcome-step.avif",
  },
  {
    id: "user-type",
    kind: "multiChoice",
    title: "Which best \n describes you?",
    description: "This helps us personalize the experience for you.",
    required: true,
    options: [
      { id: "creator", label: "I create content", value: "creator" },
      { id: "enthusiast", label: "I'm an AI enthusiast", value: "enthusiast" },
      { id: "professional", label: "I use it for work", value: "professional" },
      { id: "explorer", label: "I'm just exploring", value: "explorer" },
    ],
  },
  {
    id: "goal",
    kind: "multiChoice",
    title: "What would you \n like to create?",
    description: "This helps us understand how you want to use AI generation.",
    required: true,
    options: [
      { id: "transform", label: "Transform my photos", value: "transform" },
      { id: "generate", label: "Generate new images", value: "generate" },
      { id: "art", label: "Create digital art", value: "art" },
      { id: "fun", label: "Just have fun with AI", value: "fun" },
    ],
  },
  {
    id: "feature-video",
    kind: "feature",
    title: "See it in action",
    description: "Watch how easy it is to transform your photos.",
    video:
      "https://d3ynb031qx3d1.cloudfront.net/ai-tattoo/demos/Onboarding22.mov",
  },
  {
    id: "style-preference",
    kind: "multiChoiceChips",
    title: "What's your \n preferred style?",
    description: "Select all that apply.",
    required: true,
    options: [
      { id: "realistic", label: "Realistic", value: "realistic" },
      { id: "artistic", label: "Artistic", value: "artistic" },
      { id: "minimal", label: "Minimal", value: "minimal" },
      { id: "vibrant", label: "Vibrant", value: "vibrant" },
      { id: "dark", label: "Dark", value: "dark" },
      { id: "fantasy", label: "Fantasy", value: "fantasy" },
      { id: "retro", label: "Retro", value: "retro" },
      { id: "futuristic", label: "Futuristic", value: "futuristic" },
      { id: "nature", label: "Nature", value: "nature" },
      { id: "abstract", label: "Abstract", value: "abstract" },
    ],
  },
  {
    id: "reviews-loading",
    kind: "reviews",
    title: "Setting things up \n for you",
    timeout: 8000,
    finalMessage: "You're all set to get started",
    reviews: [
      {
        stars: 5,
        title: "Incredible results!",
        review:
          "The AI transformations are stunning. I use this every day for my content creation. The quality is unlike anything I've tried before.",
        createdAt: new Date("2025-11-19"),
        author: "Alex M.",
      },
      {
        stars: 5,
        title: "Game changer",
        review:
          "This app completely changed how I create visual content. The AI understands exactly what I want and delivers every time.",
        createdAt: new Date("2025-10-05"),
        author: "Sarah K.",
      },
      {
        stars: 5,
        title: "Worth every penny",
        review:
          "I was skeptical at first but the results speak for themselves. Highly recommended for anyone who wants to level up their visuals.",
        createdAt: new Date("2025-09-22"),
        author: "Jordan T.",
      },
    ],
  },
  {
    id: "congratulations",
    kind: "congratulations",
    title: "You're all set!",
    description: "Your personalized AI studio is ready.",
  },
];

const STEP_INDEX_BY_ID = Object.fromEntries(
  ONBOARDING_STEPS.map((step, index) => [step.id, index]),
);

export const getNextStepIndex = (
  step: OnboardingStep,
  currentIndex: number,
): number => {
  if (step.next) {
    const nextIndex = STEP_INDEX_BY_ID[step.next];
    if (typeof nextIndex === "number") {
      return nextIndex;
    }
  }
  return currentIndex + 1;
};

export const isStepComplete = (
  step: OnboardingStep,
  answers: OnboardingAnswers,
): boolean => {
  if (!step.required) {
    return true;
  }

  const answer = answers[step.id];

  if (step.kind === "singleChoice") {
    return typeof answer === "string" && answer.length > 0;
  }

  if (step.kind === "multiChoice" || step.kind === "multiChoiceChips") {
    return Array.isArray(answer) && answer.length > 0;
  }

  if (step.kind === "text") {
    return typeof answer === "string" && answer.trim().length > 0;
  }

  return true;
};
