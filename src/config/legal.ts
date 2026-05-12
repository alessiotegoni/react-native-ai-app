import { appConfig } from "./app";

export type LegalSection = {
  title: string;
  paragraphs: string[];
  bullets?: string[];
  subsections?: { title: string; bullets: string[] }[];
};

const name = appConfig.name;

export function getPrivacyPolicySections(): LegalSection[] {
  return [
    {
      title: "1. Information We Collect",
      paragraphs: [
        `When you use ${name}, we may collect the following information:`,
      ],
      bullets: [
        "Photos you upload for AI image processing",
        "Device information and usage analytics",
        "Preferences and settings stored locally on your device",
      ],
    },
    {
      title: "2. How We Use Your Information",
      paragraphs: ["We use your information to:"],
      bullets: [
        "Provide AI-powered image generation services",
        "Improve our app functionality and user experience",
        "Process and analyze uploaded images for AI generation",
        "Send important updates about our services",
      ],
    },
    {
      title: "3. AI Processing and Third-Party Services",
      paragraphs: [
        `Our service uses third-party AI technologies to process your images and generate new ones. Important information about AI processing:`,
      ],
      bullets: [
        "Your images may be processed by third-party AI services in accordance with their privacy policies",
        "AI processing occurs on secure servers with encryption",
        "We implement content filtering to prevent processing of prohibited content",
        "AI processing is subject to the terms and privacy policies of our third-party providers",
        "We may use anonymized, aggregated data to improve our AI models",
      ],
    },
    {
      title: "4. Image Processing and Storage",
      paragraphs: [
        "Your uploaded photos are processed using AI technology to generate images. We take your privacy seriously:",
      ],
      bullets: [
        "Images are processed securely and encrypted",
        "We do not share your personal photos with unauthorized third parties",
        "You can delete your images at any time",
        "Images are automatically deleted after 30 days unless saved by you",
        "We may retain metadata for security and abuse prevention purposes",
      ],
    },
    {
      title: "5. In-App Purchases",
      paragraphs: [
        `${name} offers subscription plans through the Apple App Store and Google Play Store. All purchases and payment processing are handled entirely by Apple or Google, depending on your device. We do not collect, store, or have access to your payment information.`,
      ],
    },
    {
      title: "6. Data Sharing and Disclosure",
      paragraphs: [
        "We do not sell, trade, or otherwise transfer your personal information to third parties, except:",
      ],
      bullets: [
        "When required by law or legal process",
        "To protect our rights, property, or safety",
        "With AI service providers who process your images under strict confidentiality and security agreements",
      ],
    },
    {
      title: "7. Data Security",
      paragraphs: [
        "We implement appropriate security measures to protect your information:",
      ],
      bullets: [
        "End-to-end encryption for image uploads",
        "Secure servers with regular security updates",
        "Regular security audits and monitoring",
        "Compliance with third-party AI provider security standards",
      ],
    },
    {
      title: "8. Your Rights",
      paragraphs: ["You have the right to:"],
      bullets: [
        "Request deletion of any data associated with your device",
        "Opt-out of analytics collection",
        "Request information about AI processing of your data",
        "Contact us with questions about your data",
      ],
    },
    {
      title: "9. Children's Privacy",
      paragraphs: [
        "Our service is not intended for children under 13. We do not knowingly collect personal information from children under 13. We also do not knowingly process images of minors without proper parental consent. If you are a parent or guardian and believe your child has provided us with personal information, please contact us immediately.",
      ],
    },
    {
      title: "10. International Users",
      paragraphs: [
        "If you are accessing our service from outside the United States, please be aware that your information may be transferred to, stored, and processed in the United States and other countries where our servers and AI service providers are located.",
      ],
    },
    {
      title: "11. Changes to This Privacy Policy",
      paragraphs: [
        'We may update this Privacy Policy from time to time, including changes required by our AI service providers or applicable law. We will notify you of any changes by posting the new Privacy Policy on this page and updating the "Last updated" date.',
      ],
    },
    {
      title: "12. Contact Us",
      paragraphs: [
        "If you have any questions about this Privacy Policy or our data practices, please contact us at:",
      ],
    },
  ];
}

export function getTermsOfServiceSections(): LegalSection[] {
  return [
    {
      title: "1. Acceptance of Terms",
      paragraphs: [
        `By accessing and using ${name} ("the Service"), you accept and agree to be bound by the terms and provision of this agreement. If you do not agree to abide by the above, please do not use this service.`,
      ],
    },
    {
      title: "2. Description of Service",
      paragraphs: [
        `${name} is an AI-powered image generation application that uses artificial intelligence to create and transform images. The service includes:`,
      ],
      bullets: [
        "AI-powered image generation technology",
        "Image transformation and editing on uploaded photos",
        "Access to AI styles and presets",
        "Custom prompt and image upload functionality",
      ],
    },
    {
      title: "3. User Responsibilities",
      paragraphs: ["When using our service, you agree to:"],
      bullets: [
        "Use the service only for lawful purposes",
        "Not upload inappropriate, offensive, or copyrighted content",
        "Respect intellectual property rights",
        "Not attempt to reverse engineer or hack the service",
      ],
    },
    {
      title: "4. Subscription Plans and Fair Usage Policy",
      paragraphs: [
        `We offer various subscription plans through the Apple App Store and Google Play Store. All billing, renewals, and cancellations are managed by Apple or Google. To ensure fair access and prevent abuse:`,
      ],
      bullets: [
        "Unlimited plans are subject to fair usage policies",
        "We reserve the right to implement reasonable usage limits to prevent abuse",
        "Excessive or abusive usage may result in temporary throttling",
        "Fair usage limits are designed to accommodate typical user needs while maintaining service quality for all users",
        "We may modify subscription features and limits with reasonable notice",
        "To manage or cancel your subscription, use your device's App Store or Play Store settings",
      ],
    },
    {
      title: "5. Content and Intellectual Property",
      paragraphs: ["Regarding content and intellectual property:"],
      bullets: [
        "You retain ownership of photos you upload",
        "You grant us permission to process your images for AI generation",
        "Our AI technology and generated designs are protected by copyright",
        "You may not redistribute or resell our content",
        "Generated images are for personal use only",
      ],
    },
    {
      title: "6. Privacy and Data Protection",
      paragraphs: [
        "Your privacy is important to us. Our collection and use of personal information is governed by our Privacy Policy. By using the service, you consent to the collection and use of information as outlined in our Privacy Policy.",
      ],
    },
    {
      title: "7. Disclaimer of Warranties",
      paragraphs: [
        'The service is provided "as is" without warranties of any kind:',
      ],
      bullets: [
        "We do not guarantee the accuracy of AI-generated images",
        "Actual results may vary from expectations",
        "The service may have technical limitations or interruptions",
        "AI generation results depend on many factors outside our control",
      ],
    },
    {
      title: "8. Limitation of Liability",
      paragraphs: ["To the fullest extent permitted by law:"],
      bullets: [
        "We are not liable for any indirect, incidental, or consequential damages",
        "Our total liability shall not exceed the amount paid for the service",
        "We are not responsible for decisions based on AI-generated content",
        "Users assume full responsibility for how they use generated images",
      ],
    },
    {
      title: "9. AI Service and Third-Party Technologies",
      paragraphs: [
        "Our service utilizes third-party AI technology to provide image generation features. By using our service, you acknowledge and agree that:",
      ],
      bullets: [
        "Your images may be processed by third-party AI services",
        "You must comply with applicable AI provider usage policies",
        "AI-generated images are simulations and may not be perfectly accurate",
        "We may update or change AI providers without prior notice",
        "Third-party service availability may affect our functionality",
      ],
    },
    {
      title: "10. Prohibited Uses and Content Restrictions",
      paragraphs: [
        "In accordance with our AI service providers' policies and applicable laws, you may not use the service for any of the following prohibited activities:",
      ],
      subsections: [
        {
          title: "General Prohibited Uses:",
          bullets: [
            "Any unlawful purpose or activity",
            "Violating any intellectual property rights",
            "Transmitting viruses or malicious code",
            "Commercial use without authorization",
            "Circumventing our safety filters or abuse protections",
          ],
        },
        {
          title: "Content Restrictions — You may not upload or generate:",
          bullets: [
            "Content relating to child sexual abuse or exploitation",
            "Content that facilitates violent extremism or terrorism",
            "Non-consensual intimate imagery",
            "Content that facilitates self-harm",
            "Sexually explicit content created for pornography or sexual gratification",
            "Content promoting hatred, harassment, bullying, or violence",
            "Content that violates others' privacy rights or uses personal data without consent",
            "Content intended for fraud, scams, or deceptive practices",
            "Content that impersonates individuals to deceive others",
            "Spam, phishing, or malware-related content",
          ],
        },
        {
          title: "Age and Safety Restrictions:",
          bullets: [
            "Images of minors (under 18) without verifiable parental consent",
            "Content that could facilitate harm to minors",
            "Images that track or monitor people without their consent",
          ],
        },
      ],
    },
    {
      title: "11. AI-Generated Content Disclaimer",
      paragraphs: ["Important disclaimers regarding AI-generated content:"],
      bullets: [
        "All generated images are AI simulations, not professional advice",
        "AI results may contain inaccuracies, artifacts, or unexpected variations",
        "Generated content should not be considered as human-created artwork",
        "We cannot guarantee the accuracy, completeness, or suitability of AI outputs",
        "Users should verify all results and consult professionals before making decisions",
        "AI processing is subject to the terms and limitations of our third-party providers",
      ],
    },
    {
      title: "12. Content Monitoring and Enforcement",
      paragraphs: [
        "To ensure compliance with these terms and our AI providers' policies:",
      ],
      bullets: [
        "We may monitor uploaded content using automated systems",
        "Prohibited content will be automatically rejected or removed",
        "Repeated violations may result in service restriction",
        "We reserve the right to refuse service to users who violate policies",
        "Appeals for content decisions can be submitted through our support channels",
      ],
    },
    {
      title: "13. Service Access",
      paragraphs: [
        "We reserve the right to restrict access for users who violate these terms, including violations of AI service provider policies. You may stop using the service at any time. To cancel a subscription, use your device's App Store or Play Store settings.",
      ],
    },
    {
      title: "14. Age Restrictions",
      paragraphs: [
        "Users must be at least 13 years old to use this service. Users under 18 should have parental supervision. Always check local laws regarding age restrictions for AI-generated content services.",
      ],
    },
    {
      title: "15. Changes to Terms",
      paragraphs: [
        "We reserve the right to modify these terms at any time, including changes required by our AI service providers or applicable law. Users will be notified of significant changes, and continued use of the service constitutes acceptance of modified terms.",
      ],
    },
    {
      title: "16. Governing Law",
      paragraphs: [
        "These terms shall be governed by and construed in accordance with applicable law, without regard to conflict of law provisions.",
      ],
    },
    {
      title: "17. Contact Information",
      paragraphs: [
        "If you have any questions about these Terms of Service, please contact us at:",
      ],
    },
  ];
}
