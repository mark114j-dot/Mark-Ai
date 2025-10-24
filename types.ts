
import React from 'react';
import { LucideProps } from 'lucide-react';

export type ToolCategory = 
  'essentials' | 
  'content' |
  'image' | 
  'video' | 
  'developer' |
  'business' | 
  'productivity' |
  'lifestyle';

export type ToolName = 
  // Essentials
  'library' | 
  'infinite-chat' | 
  'chat' | 
  'summarize' | 
  'live-conversation' |
  
  // Content
  'blog-writer' |
  'ad-copy' |
  'social-media' |
  'email-writer' |
  'script-writer' |
  'story-generator' |
  'resume-builder' |
  'cover-letter' |
  'proofreader' |
  'translator' |
  'typography-ai' |
  'text-to-presentation' |

  // Image
  'image' | 
  'image-upscaler' |
  'background-remover' |
  'photo-to-sketch' |
  'color-palette' |
  'logo-maker' |
  'interior-designer' |
  'character-concept' |

  // Video
  'video' | 
  'video-analysis' |
  'video-clipper' |
  'subtitle-generator' |
  'text-to-speech' |
  
  // Developer
  'code-generator' |
  'code-explainer' |
  'regex-generator' |
  'sql-writer' |
  'api-docs' |
  'unit-tests' |
  'math-solver' |

  // Business
  'ecommerce' | 
  'business-plan' |
  'swot-analysis' |
  'market-research' |
  'lead-gen' |
  'feedback-analyzer' |
  'presentation' |
  'seo-optimizer' |
  'meeting-summarizer' |
  'template-library' |

  // Productivity
  'todo' | 
  'weather' | 
  'notebook-lm' |

  // Lifestyle
  'travel-planner' |
  'finance-tracker' |
  'meal-planner' |
  'dream-interpreter' |
  'workout-planner' |
  'meal-decider-wheel' |
  'fortune-teller';

export interface Tool {
    id: ToolName;
    title: string;
    description: string;
    icon: React.ForwardRefExoticComponent<Omit<LucideProps, "ref"> & React.RefAttributes<SVGSVGElement>>;
    category: ToolCategory;
    implemented: boolean;
    requiredPlan?: UserPlan;
}

export interface ChatMessage {
    sender: 'user' | 'bot';
    text: string;
    status?: 'sending' | 'sent' | 'error';
    citations?: { uri: string, title: string }[];
    files?: {
        name: string;
        type: string;
        url: string; // Data URL for preview
    }[];
}

export interface Todo {
    id: number;
    text: string;
    completed: boolean;
}

export type UserPlan = 'Free Trial' | 'Pro' | 'Enterprise';

export interface UserProfile {
    name: string;
    email: string;
    avatar: string | null;
    plan: UserPlan;
}

export interface ToolComponentProps {
    showNotification: (message: string, type: 'success' | 'error') => void;
    userProfile: UserProfile | null;
}

export interface Product {
    productName: string;
    seller: string;
    rating: string;
    price: string;
    imageUrl: string;
    purchaseUrl: string;
}

// Fix: Export the 'WritingAssistanceAction' type to resolve an import error.
export type WritingAssistanceAction = 'rephrase' | 'fix' | 'expand' | 'explain';
