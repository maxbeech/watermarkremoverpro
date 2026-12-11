import type { BrandId } from '@/lib/site'

/**
 * Search-result titles and descriptions, kept apart from the page copy.
 *
 * Titles and snippets are written for a results page: the query words first,
 * under 60 characters, no brand tail (see src/lib/seo-title.ts). The on-page H1,
 * intro and structured data are untouched, so a retitle here can never change
 * what a page says. Keys are `blog/<slug>` or `<group>/<slug>`; a page with no
 * entry falls back to the title and description in its own content file.
 */

export interface SeoOverride {
  title?: string
  description?: string
}

const LANGUAGES = ['English', 'Spanish', 'French', 'German', 'Portuguese'] as const

const wrpLanguages = Object.fromEntries(
  LANGUAGES.map((l) => [
    `in/${l.toLowerCase()}`,
    {
      title: `${l} AI Watermark Check, On Your Device`,
      description: `Check ${l} writing for a statistical AI provenance mark, with a baseline measured from real ${l} prose. Runs in your browser.`,
    },
  ])
)

const npLanguages = Object.fromEntries(
  LANGUAGES.map((l) => [
    `in/${l.toLowerCase()}`,
    {
      title: `${l} AI Humaniser, On Your Device`,
      description: `Rewrite ${l} writing so it sounds like you again, measured against a baseline built from real ${l} prose. Runs in your browser.`,
    },
  ])
)

export const SEO_OVERRIDES: Record<BrandId, Record<string, SeoOverride>> = {
  watermarkremoverpro: {
    // Blog. Retitled to lead with the query people actually type.
    'blog/what-is-an-ai-watermark-detector': {
      title: 'AI Watermark Detector: How Detection Actually Works',
    },
    'blog/turnitin-ai-false-positive-how-to-check': {
      title: 'Turnitin AI False Positive: How to Check Your Essay',
    },
    'blog/turnitin-ai-detector-vs-watermarkremoverpro': {
      title: 'Turnitin AI Detector vs WatermarkRemoverPro',
    },
    'blog/openai-chatgpt-text-watermark-eu-textgrain': {
      title: 'ChatGPT Watermark in the EU: What textGrain Means',
    },
    'blog/gptzero-review-false-positives': {
      title: 'Is GPTZero Accurate? False Positives and Bias',
      description:
        'Is GPTZero accurate? A review of its false-positive rate, its bias against non-native English writing, and what to check before you trust a score.',
    },
    'blog/mcp-ai-provenance-tool-agent-disclosure': {
      title: 'MCP AI Provenance Tool: Check Before Your Agent Hands Off',
    },
    'blog/can-a-rewrite-reduce-ai-detection': {
      title: 'Rewrite Text to Avoid AI Detection: What Actually Works',
      description:
        'You cannot remove AI detection with a guarantee. What a rewrite can reduce on your own writing, what it cannot, and what to do first if a draft gets flagged.',
    },
    'blog/can-you-make-ai-text-undetectable': {
      title: 'Can You Make AI Text Undetectable? What a Test Shows',
      description:
        'No honest tool can make AI text undetectable. We ran one 68-word paragraph through a rewrite and checked it before and after, with real scores and their limits.',
    },

    // Long-tail pages.
    'for/university-students': {
      title: 'Accused of Using AI on an Essay? Check It Yourself',
      description:
        'Check your own coursework for a statistical AI provenance mark, learn what a detector result does and does not prove, and prepare an academic-misconduct appeal.',
    },
    'for/freelance-writers': {
      title: 'Client Says Your Copy Failed an AI Detector? Check It',
      description:
        'Check your own drafts for a statistical AI provenance mark before a client dispute escalates, and get a dated evidence report you can attach to an invoice.',
    },
    'for/journalists': {
      title: 'Check Your Filed Copy for an AI Provenance Mark',
      description:
        'For reporters and editors: check filed copy for a statistical AI provenance mark before publication, with the method and its limits stated in full.',
    },
    'for/non-native-english-writers': {
      title: 'AI Detectors Flag Non-Native English More: What to Do',
      description:
        'AI detectors flag non-native English writing disproportionately. What the bias is, why it happens, and how to check your own work for an actual provenance mark.',
    },
    'for/grant-and-bid-writers': {
      title: 'AI Disclosure in Grant and Tender Submissions',
      description:
        'Funders and procurement bodies increasingly ask for AI-use disclosure. Check a submission for a provenance mark before filing, and keep a dated record.',
    },
    'vs/originality-ai': {
      title: 'WatermarkRemoverPro vs Originality.ai: Own Work vs Others',
      description:
        'A keyed provenance-mark test you run on your own writing, versus a detector that judges whether text reads as machine-generated. How the two differ.',
    },
    'vs/ai-humanizer-tools': {
      title: 'WatermarkRemoverPro vs AI Humanizer Tools Compared',
      description:
        'How the on-device rewrite differs from QuillBot, Undetectable.ai and StealthGPT: nothing uploaded, and no "undetectable" promise.',
    },
    'guide/ai-detection-false-positive': {
      title: 'AI Detector False Positive: Why It Happens, What to Do',
    },
    'guide/chatgpt-watermark': {
      title: 'ChatGPT Watermark: textGrain, the EU Rollout and Detection',
      description:
        'OpenAI is adding an invisible text watermark to ChatGPT and Codex in the EU. How textGrain works, what OpenAI says about editing, and who can detect it.',
    },
    'guide/chatgpt-vs-claude-watermark': {
      title: 'ChatGPT vs Claude Watermark: Scope, Method, Detection',
      description:
        'OpenAI marks ChatGPT text in the EU; Anthropic says Claude text from models released after 2 August 2026 carries its mark. Who can detect each.',
    },
    'guide/textgrain': {
      title: 'textGrain Explained: OpenAI’s Text Watermark and Limits',
      description:
        'textGrain is OpenAI’s invisible watermark for ChatGPT and Codex text in the EU. Detection rates by length, what word replacement does, and who can detect it.',
    },
    'guide/remove-chatgpt-watermark': {
      title: 'Remove the ChatGPT Watermark: What Weakens textGrain',
      description:
        'The ChatGPT text watermark lives in word choice, not hidden characters. What OpenAI’s numbers say about editing, and how to set the 25% target in the rewrite.',
    },
    'guide/textgrain-vs-synthid': {
      title: 'textGrain vs SynthID Text: How the Watermarks Compare',
    },
    'guide/claude-ai-watermark': {
      title: 'Claude AI Watermark: What a Provenance Mark Proves',
      description:
        'What a statistical AI provenance mark is, how green-list watermarking works, why detection needs a key, and what a mark does and does not prove.',
    },
    'guide/eu-ai-act-article-50': {
      title: 'EU AI Act Article 50: AI Content Marking Explained',
      description:
        'What Article 50 requires for marking AI-generated content, why providers add statistical marks, and what it means for people whose writing is checked.',
    },
    'guide/ai-humanizer-how-it-actually-works': {
      title: 'AI Humanizer Tools: What They Actually Do',
      description:
        'How AI humanizer and paraphrasing tools work, why "undetectable" is not a claim anyone can honestly make, and what an on-device rewrite can and cannot deliver.',
    },
    'guide/does-an-ai-humanizer-help-with-turnitin': {
      title: 'Does an AI Humanizer Help With Turnitin? What Changes',
      description:
        'What an AI humanizer or rewrite tool changes about a Turnitin AI score, why that differs from integrity compliance, and where we draw the line.',
    },
    'guide/what-a-confidence-band-means': {
      title: 'Confidence Bands, z Scores and p Values Explained',
    },
    ...wrpLanguages,
  },

  neverprompted: {
    // Blog.
    'blog/why-ai-writing-sounds-like-ai': {
      title: 'Why Does AI Writing Sound Like AI? The Real Patterns',
    },
    'blog/how-to-make-ai-text-sound-human': {
      description:
        'Make AI text sound like you: restore your own examples and order of thought, then check rhythm, evidence and point of view. A short, reversible first pass.',
    },
    'blog/ai-to-human-text-what-to-change-first': {
      description:
        'Turning AI text into your own is not a button press. What to change first: your details, priorities and boundaries, then rhythm and evidence.',
    },
    'blog/ai-paraphrasing-tool-what-good-editing-looks-like': {
      description:
        'A paraphrasing tool earns its place when it preserves meaning and gives you options, not when it blurs a sentence into vagueness. What good editing looks like.',
    },
    'blog/sentence-changer-when-to-rewrite-a-sentence': {
      description:
        'The best reason to change a sentence is that the reader cannot tell what you mean on the first pass. When to rewrite one, and when to leave it alone.',
    },
    'blog/word-rewriter-preserve-your-meaning': {
      description:
        'Changing a word is easy; keeping the obligation, uncertainty or tone it carried is the part that needs care. How to rewrite words without losing your meaning.',
    },
    'blog/why-does-my-essay-get-flagged-as-ai': {
      description:
        'A flag is a prompt to review evidence and process, not a verdict on who wrote an essay. Why essays get flagged as AI and what to check before you respond.',
    },
    'blog/turnitin-ai-humanizer-what-students-need-to-know': {
      description:
        'Improving a draft’s voice and following your institution’s AI rules are different questions. What students need to know about Turnitin and humanisers.',
    },
    'blog/bypass-ai-detector-what-an-honest-tool-can-do': {
      description:
        'The phrase promises a certainty no honest tool can offer. What a rewrite can honestly do: make your own writing clearer, more specific and less formulaic.',
    },
    'blog/ai-writing-detector-results-how-to-read-them': {
      description:
        'A detector result is one measurement with uncertainty. How to read an AI writing detector score alongside the text, its history and the stakes of the decision.',
    },
    'blog/free-ai-humanizer-privacy-checklist': {
      description:
        '“Free” says nothing about where a draft goes, how long it is kept or whether it can be reused. A privacy checklist to run before you paste into any humaniser.',
    },

    // Long-tail pages.
    'for/content-marketers': {
      title: 'AI Drafts Sounding Like Nobody? A Fix for Marketers',
      description:
        'Blog posts, landing pages and email drafted with AI converge on the same phrasing. Check and rewrite your own drafts on-device before they ship.',
    },
    'for/bloggers-and-seo-writers': {
      title: 'Check Your Draft Still Shows Real Experience',
      description:
        'Google’s guidance rewards first-hand experience and a distinct voice. Check your draft against real reference prose before you publish, entirely on-device.',
    },
    'for/non-native-english-professionals': {
      title: 'Polish Your English With AI Without Losing Your Voice',
      description:
        'Using AI to tidy grammar is reasonable. Check the polish has not homogenised your phrasing into generic AI prose, entirely on-device.',
    },
    'for/students-before-submitting': {
      title: 'Check Your Essay Before You Submit It, Not After',
      description:
        'Check your own essay for AI-style phrasing and a statistical watermark before you hand it in, entirely on-device. Confidence before submission.',
    },
    'for/linkedin-and-social-writers': {
      title: 'When AI-Polished Posts Start Sounding Like Everyone’s',
      description:
        'People followed you for your voice. Check that AI-assisted LinkedIn and social posts have not been smoothed into the same generic register, on-device.',
    },
    'for/freelance-copywriters': {
      title: 'Clients Want AI-Detection-Clean Copy: Keep Your Craft',
      description:
        'Clients increasingly ask for copy that will not trip an AI detector. Check and rewrite your own drafts, entirely on-device, and keep your voice.',
    },
    'for/writers-in-the-eu': {
      title: 'ChatGPT Watermark in the EU: What Writers Should Do',
      description:
        'ChatGPT text in the EU now carries an invisible watermark. If you draft with it for work, study or publishing, here is how to keep your writing yours.',
    },
    'vs/quillbot': {
      title: 'NeverPrompted vs QuillBot for AI-Sounding Writing',
      description:
        'QuillBot is a general writing suite with a paraphraser. NeverPrompted does one job: stop your own writing reading as AI, on your device, with honest limits.',
    },
    'vs/undetectable-ai': {
      title: 'NeverPrompted vs Undetectable.ai: An Honest Comparison',
      description:
        'Undetectable.ai sells multi-detector bypass testing, batch processing and an API. NeverPrompted is narrower, on-device, and will not promise a guarantee.',
    },
    'vs/stealthgpt': {
      title: 'NeverPrompted vs StealthGPT: Generating vs Editing',
      description:
        'StealthGPT generates AI content and rewrites text, marketed on “undetectable” claims. NeverPrompted only edits writing you have already written.',
    },
    'vs/hix-bypass': {
      title: 'NeverPrompted vs HIX Bypass: Dedicated Tool vs Suite',
      description:
        'HIX Bypass is a humanizer module inside HIX.AI, a platform of 120+ writing tools. NeverPrompted is single-purpose, on-device, with its limits stated upfront.',
    },
    'vs/grammarly': {
      title: 'NeverPrompted vs Grammarly: AI Flag and Voice Compared',
      description:
        'Grammarly is a grammar checker with an AI flag, not a humanizer. What that flag likely measures, and how NeverPrompted keeps style and watermark checks apart.',
    },
    'guide/does-my-writing-sound-like-ai': {
      title: 'Does This Sound Like AI? A Real Checklist for Your Writing',
      description:
        'Does your writing sound like AI? The actual tells, a checklist you can run on your own draft now, and what an on-device check adds beyond eyeballing it.',
    },
    'guide/how-to-make-ai-text-sound-human': {
      title: 'How to Make AI Text Sound Human: What Works',
      description:
        'The concrete edits that change AI-flavoured writing: sentence rhythm, cutting hedges and stock transitions, adding specifics, and reading it aloud.',
    },
    'guide/why-does-my-writing-get-flagged-as-ai': {
      title: 'Why Does My Writing Get Flagged as AI?',
      description:
        'Classifiers measure predictability and pattern, not authorship. Why clear, edited or non-native English gets caught, and what a flag does and does not prove.',
    },
    'guide/neverprompted-how-it-actually-works': {
      title: 'How NeverPrompted Works: Rewrite, Check, On-Device',
      description:
        'What the on-device rewrite changes, how the watermark check works and why it cannot promise a result, and why nothing you paste is ever uploaded.',
    },
    'guide/make-your-essay-sound-more-human': {
      title: 'Make Your Essay Sound More Human Before You Submit',
      description:
        'Used AI to get a draft moving? A practical guide to rewriting your essay in your own voice before you hand it in, not a trick to disguise it afterwards.',
    },
    'guide/why-does-grammarly-flag-my-writing-as-ai': {
      title: 'Why Grammarly Flags Your Writing as AI (When You Wrote It)',
      description:
        'Grammarly’s AI detection measures surface style patterns, not a mark an AI system placed in the text. Why it flags human writing, and what tells you more.',
    },
    'guide/ai-tells-that-give-away-generated-text': {
      title: 'AI Tells That Give Away Generated Text: A Reference',
      description:
        'A concrete reference to the patterns that read as AI-generated: stock phrases, structural habits and rhetorical tics, worth bookmarking rather than skimming.',
    },
    'guide/turnitin-ai-humaniser-guide': {
      title: 'Turnitin AI Humaniser: The Honest Guide',
      description:
        'Two questions: does your writing register as AI to Turnitin, and is what you did permitted by your school’s policy. A humaniser only ever answers the first.',
    },
    'guide/does-chatgpt-watermark-its-text': {
      title: 'Does ChatGPT Watermark Its Text? The EU Change Explained',
      description:
        'Short, direct answers: where ChatGPT adds an invisible watermark, who can see it, whether it identifies you, and what rewriting does. Updated for October 2026.',
    },
    'guide/what-is-textgrain': {
      title: 'What Is textGrain? ChatGPT’s Hidden Watermark Explained',
      description:
        'textGrain is the invisible watermark OpenAI is adding to ChatGPT text in the EU. What it is, how it hides in your wording, and why it fades when words change.',
    },
    'guide/how-to-remove-chatgpt-watermark-from-text': {
      title: 'How to Remove the ChatGPT Watermark From Text',
      description:
        'The ChatGPT watermark is not hidden characters, so deleting them will not help. What weakens it, how many words to change, and how to keep your meaning.',
    },
    ...npLanguages,
  },
}

/** Resolve the override for a page key under one brand. */
export function seoOverrideFor(brand: BrandId, key: string): SeoOverride {
  return SEO_OVERRIDES[brand][key] ?? {}
}
