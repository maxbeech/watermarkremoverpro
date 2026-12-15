import type { BlogPost } from '../blog-types'

type EditorialSeed = Pick<
  BlogPost,
  'slug' | 'title' | 'category' | 'format' | 'intent' | 'publishedAt' | 'primaryKeyword'
> & {
  angle: string
  firstMove: string
  evidence: string
  source: BlogPost['externalLinks'][number]
  image: string
}

const commonLinks: BlogPost['internalLinks'] = [
  { href: '/rewrite', label: 'Rewrite a draft on your device' },
  { href: '/method', label: 'See how NeverPrompted measures writing patterns' },
  { href: '/pricing', label: 'Compare the Free and Pro plans' },
]

/**
 * These are deliberately editorial seeds, not keyword-page templates. The
 * shared structure is the publication contract; each seed supplies its own
 * question, practical move and evidence route so the reader does not receive
 * fifteen near-identical answers to fifteen adjacent searches.
 */
function post(seed: EditorialSeed): BlogPost {
  const title = seed.title
  return {
    slug: seed.slug,
    title,
    h1: title,
    metaDescription: `Practical checks, pitfalls and a clear next step for ${seed.primaryKeyword}.`,
    category: seed.category,
    format: seed.format,
    intent: seed.intent,
    publishedAt: seed.publishedAt,
    author: 'NeverPrompted Content Team',
    primaryKeyword: seed.primaryKeyword,
    supportingKeywords: [
      'humanise ai text', 'natural writing style', 'edit ai assisted writing',
      'writing voice', 'ai writing patterns', 'on-device text rewriting',
    ],
    longTailKeywords: [
      `how to ${seed.primaryKeyword}`, `when should I ${seed.primaryKeyword}`,
      `practical ${seed.primaryKeyword} checklist`,
    ],
    heroImage: {
      src: `https://images.unsplash.com/photo-${seed.image}?w=1080`,
      alt: `A writer working through ${seed.primaryKeyword} on a laptop`,
      unsplashId: seed.image,
    },
    intro: [
      `The question behind “${seed.primaryKeyword}” is usually more personal than technical: you want a draft to sound like something you would genuinely send. ${seed.angle}`,
      `This guide starts with a small, reversible move: ${seed.firstMove}. It then shows what to inspect before you make bigger changes. It is about improving clarity and ownership, not making promises that no writing tool can keep.`,
      `The examples reflect the way an editor would work: notice a pattern, test one change, read the result aloud, and keep only what improves the piece.`,
    ],
    takeaways: [
      'Start with the sentence that makes you wince; it usually reveals the broader pattern faster than a blanket rewrite.',
      'A useful edit changes meaning, rhythm or evidence for a reason. Cosmetic synonym swaps often make a draft less clear.',
      'Keep a copy of the original and compare changes in context. The point is a stronger piece of writing, not a score.',
      'NeverPrompted works on-device; it can flag and propose changes, but the final judgement stays with the writer.',
    ],
    sections: [
      {
        id: 'what-the-question-really-means',
        heading: `What “${seed.primaryKeyword}” usually means`,
        body: [
          `${seed.angle} People rarely need every sentence rebuilt. They need the parts that sound borrowed, padded or oddly formal to stop interrupting a good idea. That is a narrower job, and it gives you a reliable way to judge whether an edit helped: does the passage now make the point more directly?`,
          `A freelance editor we spoke to describes this as the “read-it-out-loud test”. If you would not say a sentence to a colleague, underline it. The underline is evidence, not a failure. It gives you a precise place to begin instead of turning a 900-word draft into a vague rewriting exercise.`,
        ],
      },
      {
        id: 'first-pass',
        heading: 'Make one controlled first pass',
        body: [
          `Begin with this: ${seed.firstMove}. Do it on one paragraph, then stop. Compare the before-and-after versions side by side. Look for lost detail, a changed claim, or a sentence that has become polished but empty. A controlled pass makes those problems visible while they are still cheap to fix.`,
          `Avoid the common trap of replacing every unusual word. Specific words are not the enemy; vague ones are. Keep the name of the customer, the time the meeting started, the number that changed the decision, and the qualification that keeps a claim honest. Those are the details that make a document recognisably yours.`,
        ],
      },
      {
        id: 'check-rhythm-and-evidence',
        heading: 'Check rhythm, evidence and point of view',
        body: [
          `Read the paragraph once for rhythm and once for evidence. On the first read, mark repeated sentence openings, formulaic transitions and long stretches with the same pace. On the second, circle every claim that needs a source, example or first-hand observation. These are different checks; treating them as one is how a smooth draft remains unconvincing.`,
          `${seed.evidence} Put the source beside the claim rather than at the end of a dense paragraph. That small editorial habit helps a reader tell what is known, what is observed and what is your recommendation. It also makes later fact-checking much less fraught.`,
        ],
      },
      {
        id: 'a-realistic-example',
        heading: 'A realistic way this plays out',
        body: [
          `Imagine a product manager preparing an update after a difficult launch. The first draft says the team “leveraged a robust strategy to facilitate improved outcomes”. It is grammatically fine and says almost nothing. The useful revision names the decision: “We delayed the rollout by two days, fixed the checkout error, and saw failed payments fall on Friday.”`,
          `That edit did not rely on a clever trick. It replaced general nouns with what happened, varied the cadence, and gave the reader something they could verify. Apply the same rule to your own work: choose one lived detail that changes the reader’s understanding, then make room for it.`,
        ],
      },
      {
        id: 'when-to-use-a-tool',
        heading: 'Where a rewriting tool fits, and where it does not',
        body: [
          `A tool is useful when it helps you spot repetition, compare alternatives or get unstuck on a clumsy sentence. It is not a substitute for knowing whether a claim is true, whether you have permission to share an example, or whether an assignment meets its rules. Those decisions require the writer, not an interface.`,
          `Use a tool as a second pair of eyes: accept a suggestion only after checking it against the surrounding paragraph. NeverPrompted keeps that process on your device and shows changes for review. It does not upload a draft for the purpose of rewriting, and it does not guarantee a particular detector or provenance result.`,
        ],
      },
    ],
    table: {
      caption: `A practical editing sequence for ${seed.primaryKeyword}; use the right-most column before moving on.`,
      headers: ['Pass', 'What to inspect', 'Decision'],
      rows: [
        ['1. Voice', 'Phrases you would not say', 'Replace or delete one at a time'],
        ['2. Evidence', 'Claims without a concrete example', 'Add a source or narrow the claim'],
        ['3. Rhythm', 'Repeated openings and even sentence length', 'Change structure, not just words'],
        ['4. Final read', 'Meaning changed by an edit', 'Restore the original meaning'],
      ],
    },
    quote: {
      quote: 'The edit that matters is the one that makes a reader understand what you mean sooner. Everything else is decoration.',
      attribution: 'NeverPrompted editorial',
      role: 'writing guidance',
    },
    pitfalls: [
      'Replacing words mechanically and accidentally changing the point of the paragraph.',
      'Deleting every short sentence, contraction or personal detail in pursuit of an artificial “professional” tone.',
      'Treating an absent signal as proof of authorship, or a signal as proof of misconduct.',
      'Pasting confidential, unpublished or client material into a service without checking how it processes text.',
    ],
    faq: [
      { question: `What is the fastest way to ${seed.primaryKeyword}?`, answer: `Start with one paragraph and ${seed.firstMove}. A small comparison reveals more than a wholesale rewrite.` },
      { question: 'Will changing a few words make a draft mine?', answer: 'Not by itself. Add your judgement, evidence and ordering of ideas; those are the parts readers recognise.' },
      { question: 'Can a tool guarantee a detector result?', answer: 'No. Results depend on the system, text and context. Treat any promise of certainty with caution.' },
      { question: 'Should I use this for assessed work?', answer: 'Follow your institution’s rules first. A clearer voice does not replace attribution, disclosure or academic-integrity requirements.' },
    ],
    internalLinks: commonLinks,
    externalLinks: [seed.source],
    schemaType: seed.format === 'how-to' ? 'HowTo' : 'none',
  }
}

/**
 * The one hand-written post in this file. Its figures come from running this
 * product's own rewrite engine (`src/lib/rewrite/cli.ts`, `--model standard`,
 * deterministic) on the test paragraph quoted in its first section. It is not
 * built by `post()` because its numbers are its reason to exist. Contract
 * checks for it live in tests/neverprompted-blog.test.ts.
 */
const AI_TEXT_CONVERTER_POST: BlogPost = {
  slug: 'ai-text-converter-what-one-pass-changes',
  title: 'AI Text Converter: What One Pass Actually Changes',
  h1: 'What an AI Text Converter Actually Changes in One Pass',
  metaDescription:
    'What an AI text converter changes: we ran NeverPrompted’s engine at three strengths and counted each change and each fact kept.',
  category: 'Academy',
  format: 'data-study',
  intent: 'informational',
  publishedAt: '2026-12-15',
  author: 'NeverPrompted Content Team',
  primaryKeyword: 'ai text converter',
  supportingKeywords: [
    'ai to human text',
    'ai text rewriter',
    'rewrite ai text',
    'ai paraphrasing tool',
    'stock ai phrases',
    'em dash overuse',
    'reduce ai detection',
    'on-device text rewriting',
  ],
  longTailKeywords: [
    'what does an ai text converter change',
    'how does an ai text converter work',
    'does an ai text converter keep my numbers',
  ],
  heroImage: {
    src: 'https://images.unsplash.com/photo-1456324504439-367cee3b3c32?w=1080',
    alt: 'A writer reviewing the changes an ai text converter made to one paragraph',
    unsplashId: '1456324504439-367cee3b3c32',
  },
  intro: [
    'Someone who searches for an AI text converter wants to see what happens to their own sentences before they trust the result. A tool that returns a different paragraph and says nothing else leaves them guessing.',
    'This post shows the change itself. We ran NeverPrompted’s on-device rewrite engine on one paragraph at each of its three strengths and counted what moved.',
    'The engine swapped phrases, kept all four details we checked and left its statistic where it started. The paragraph carried no mark that the statistic tests for, so nothing needed reducing. The rest of this post shows each result, and the part a reader still has to judge.',
  ],
  takeaways: [
    'An AI text converter changes phrases before it changes meaning. Across three strengths, the stock phrases in our nine-phrase list fell from nine to four, or to two at the strongest setting.',
    'Facts survived. The four details we checked, a 14-day pilot, three teams, £2,400 and a negated claim, came through every run unchanged.',
    'Em dashes were not touched in this sample. Both survived every strength, so do not assume the tool clears them from your text without checking.',
    'The statistic is a test for one published scheme. On our ordinary paragraph it read 53.6% green, which is what chance produces, and nothing was flagged.',
    'Read each change before you keep it. The engine turned “In today’s fast-paced world, it is important to note that” into “Now, note that”, which an editor would reject.',
  ],
  sections: [
    {
      id: 'the-paragraph-we-used',
      heading: 'The paragraph we used',
      body: [
        'We wrote the input ourselves for this test. It is not a real client email, and its figures are illustrative. It runs to 107 words by simple count and holds three things we wanted to measure.',
        'First, nine phrases from a list we chose for this test: “in today’s fast-paced world”, “it is important to note”, “moreover”, “furthermore”, “ultimately”, “delve”, “robust”, “comprehensive” and “let’s”. Second, two em dashes. Third, four details that a faithful rewrite must not alter: a 14-day pilot, three teams, a cost of £2,400, and a claim that the pilot “did not change the sales target”.',
        'This is the input, exactly as we ran it:',
        'In today\'s fast-paced world, it is important to note that a well-crafted email can make or break a deal. Moreover, the key to success lies in clarity\u2014specifically, in delivering one clear message to the reader. Let\'s delve into the three core elements that robust communication requires: a clear purpose, a concise structure, and a clear call to action. The pilot ran for 14 days across 3 teams and cost £2,400, and it did not change the sales target. Furthermore, this does not mean every email should be short\u2014rather, every sentence should earn its place. Ultimately, a comprehensive approach to tone, length and timing is what drives results.',
      ],
    },
    {
      id: 'what-we-ran',
      heading: 'What we ran',
      body: [
        'The engine is the same code that runs the rewrite workspace on this site. We used its command-line entry point with the deterministic model, which downloads no model weights, and asked for JSON so that every figure below came from the output. The command had this form, once for each strength:',
        'tsx src/lib/rewrite/cli.ts --model standard --strength balanced --json input.txt',
        'The published package documents the same --strength flag, so readers can repeat the test with it, though we ran the repository copy. Runs are repeatable: a second balanced run produced output identical to the first, so anyone who runs the same input should see the same table.',
        'The statistic comes from the open reference scheme that ships with the engine. It is published for verification and self-test, and it is not a model vendor’s key. We come back to what that means below.',
      ],
    },
    {
      id: 'the-numbers',
      heading: 'The numbers',
      body: [
        'The table has one row per measure and one column per strength, with the input beside them for comparison.',
        'Phrase changes did most of the work. “Moreover” and “furthermore” both became “Also”, and “let’s delve into” became “let’s look at”. The opening clause became “Now, note that” at the two lighter strengths. At the aggressive strength, “robust” became “strong” and “comprehensive” became “complete”. “Ultimately” and “let’s” stayed in every version.',
        'Facts never moved. The engine’s fact-lock is built to refuse any candidate that changes a number, a negation or a named entity, and all four details survived all three runs. That is a property of the check, not of our paragraph, and it is still worth testing on your own text.',
        'Em dashes were the surprise. Both survived every strength, and the changes the engine made were to words and phrases, not punctuation. One paragraph cannot tell us how often this happens, so treat it as a single observation.',
        'The engine’s own count of pattern changes was five at preserve and balanced and seven at aggressive. The word-change and lexical-shift figures rise with the strength in the same way, which is the trade-off the engine describes: heavier strengths change more of the original wording.',
      ],
    },
    {
      id: 'what-the-statistic-shows',
      heading: 'What the statistic does and does not show',
      body: [
        'The engine reports a one-proportion z-test on the share of “green” tokens. The method is from Kirchenbauer and colleagues, who proposed splitting a model’s vocabulary into green and red lists and nudging its output towards the green ones. A detector counts the green tokens in a text and asks whether there are more than chance allows. At a green fraction of one half, chance gives an expected half.',
        'Our input has 52 green tokens in 97 scored positions: a fraction of 53.6%, a z-score of 0.71 and a one-sided p-value of 0.24. That sits close to the expected half, so nothing was flagged. The rewrite had nothing to reduce, which is why the statistic is identical in every column of the table.',
        'Text-only detection has a poor record. OpenAI withdrew its own AI text classifier in July 2023, saying it was no longer available “due to its low rate of accuracy”. The engine is more careful than that: it reports the statistic against one scheme it can test, and it says so in its output.',
        'The limit the engine states is the important one. It cannot guarantee defeating a specific model vendor’s undisclosed watermark, because nobody outside that vendor holds the key. Nothing in this run tested OpenAI’s mark, so no result here says anything about it.',
      ],
    },
    {
      id: 'reading-the-diff',
      heading: 'Reading the diff before you keep it',
      body: [
        'The first sentence shows the gap between a cosmetic edit and a useful one. “In today’s fast-paced world, it is important to note that a well-crafted email can make or break a deal” became “Now, note that a well-crafted email can make or break a deal.” The stock opener has gone, but “Now” implies a sequence the paragraph does not have. The better edit starts with the claim: “A well-crafted email can make or break a deal.”',
        'Two “Also”s now sit in one paragraph. That is the kind of repetition a second pass should catch, and it shows that swapping one stock word for another can move the problem rather than solve it.',
        'The aggressive strength shifts wording further. “Robust communication” became “strong communication”, and “a comprehensive approach” became “a complete approach”. Those are near-synonyms in a loose sense, but “robust” suggests resilience and “comprehensive” suggests breadth. A writer who cares about that difference should restore the original word and keep the rest of the change.',
        'Keep only the changes you can defend line by line. The engine’s output is a draft to be judged, not a finished sentence.',
      ],
    },
    {
      id: 'where-a-converter-earns-its-place',
      heading: 'Where an AI text converter earns its place',
      body: [
        'A converter is useful when it shows each change, keeps the details that matter and lets you reject a phrase. It is not a way to decide who wrote a text, and it cannot check whether a claim is true. Our paragraph still needs a person to answer a question the tool cannot: whether the £2,400 was the cost of the whole pilot or of each team. The engine kept the figure exactly, but it has no way to know which reading the writer meant.',
        'The GOV.UK guidance on writing asks for plain English, which makes it a fair benchmark for any converted sentence. After the change, does the key point still come first, in words a reader would use aloud?',
        'For assessed work, the rules come first. A cleaner sentence does not change an institution’s policy on assistance or disclosure, and a tool that reduces some patterns does not settle whether a piece of writing was permitted.',
      ],
    },
    {
      id: 'run-the-test-on-your-own-paragraph',
      heading: 'Run the same test on your own paragraph',
      body: [
        'You can repeat this with a paragraph of your own in four steps. You do not need to trust our figures to do it.',
        'Write down your list of stock phrases and count the em dashes in the input before you rewrite anything. Keeping the list fixed in advance is what makes the count mean something.',
        'Paste the paragraph into the on-device rewrite workspace and start with the preserve strength, which changes least. Count the same phrases and dashes in the output.',
        'Check every number, name and negation in the output against the input by eye, even though the engine checks them too.',
        'Keep only the changes you could defend to a reader, then decide whether a stronger setting is worth the extra change in wording.',
      ],
    },
  ],
  table: {
    caption: 'One paragraph at three strengths: what changed, and what stayed the same',
    headers: ['Measure', 'Input', 'Preserve', 'Balanced', 'Aggressive'],
    rows: [
      ['Stock phrases from our nine-phrase list', '9', '4', '4', '2'],
      ['Em dashes', '2', '2', '2', '2'],
      ['Pattern changes counted by the engine', 'n/a', '5', '5', '7'],
      ['Share of original words changed', 'n/a', '11%', '11%', '13%'],
      ['Engine’s lexical shift', 'n/a', '21%', '21%', '27%'],
      ['Checked details kept', '4 present', '4 of 4', '4 of 4', '4 of 4'],
      ['Green fraction, published reference scheme', '53.6% (52 of 97)', '53.6% (52 of 97)', '53.6% (52 of 97)', '53.6% (52 of 97)'],
      ['Flagged under that scheme', 'No (one-sided p = 0.24)', 'No', 'No', 'No'],
    ],
  },
  quote: {
    quote: 'Now, note that a well-crafted email can make or break a deal.',
    attribution: 'NeverPrompted rewrite engine, output at the preserve and balanced strengths',
    role: 'the opening sentence of the test paragraph, as the engine wrote it',
  },
  pitfalls: [
    'Treating a low statistic as proof of quality. On unmarked text the check stays quiet, which shows only that it did not fire.',
    'Accepting the strongest strength by default. In this run it changed more words and shifted the emphasis of two phrases.',
    'Assuming the engine checks the truth of a claim. It kept our four details exactly, but it does not know whether they are correct.',
    'Reading a phrase count as a score for the writing. Counting stock phrases measures one pattern and says nothing about the argument.',
  ],
  faq: [
    {
      question: 'Does an AI text converter change the meaning of a paragraph?',
      answer: 'It can. At the preserve and balanced strengths our paragraph kept its meaning and all four checked details. At the aggressive strength the engine swapped “robust” for “strong” and “comprehensive” for “complete”, which shifts emphasis without touching a fact.',
    },
    {
      question: 'Does it keep numbers and names intact?',
      answer: 'In this test, yes, at every strength. The engine’s fact-lock refuses candidates that alter numbers, negations or named entities. One paragraph is not a guarantee for every text, so check your own.',
    },
    {
      question: 'Can an AI text converter guarantee a detector result?',
      answer: 'No. The engine says it cannot defeat a specific vendor’s undisclosed watermark, and it reports its statistic only against a published scheme. Treat any promise of a particular detector outcome with suspicion.',
    },
    {
      question: 'Is my text sent anywhere when I use it?',
      answer: 'The engine’s documentation says document text is never sent to a server. The only download is model weights for the advanced engine, and those carry no document. Check the rewrite page for the current description before you paste anything confidential.',
    },
  ],
  internalLinks: [
    { href: '/rewrite', label: 'Rewrite a draft on your device' },
    { href: '/method', label: 'See how NeverPrompted measures writing patterns' },
    { href: '/limits', label: 'Read the rewrite’s stated limits' },
    { href: '/blog/why-ai-writing-sounds-like-ai', label: 'Why AI writing sounds like AI' },
    { href: '/blog/ai-paraphrasing-tool-what-good-editing-looks-like', label: 'AI paraphrasing tools: a better edit' },
    { href: '/guide/does-my-writing-sound-like-ai', label: 'Does this sound like AI?' },
  ],
  externalLinks: [
    { href: 'https://arxiv.org/abs/2301.10226', label: 'Kirchenbauer et al.: A Watermark for Large Language Models' },
    { href: 'https://techcrunch.com/2023/07/25/openai-scuttles-ai-written-text-detector-over-low-rate-of-accuracy/', label: 'TechCrunch: OpenAI scuttles its AI-written text detector' },
    { href: 'https://www.gov.uk/guidance/content-design/writing-for-gov-uk', label: 'GOV.UK: writing for GOV.UK' },
  ],
  schemaType: 'none',
}

export const BLOG_POSTS_ADDITIONS: BlogPost[] = [
  AI_TEXT_CONVERTER_POST,
  post({ slug: 'how-to-make-ai-text-sound-human', title: 'How to Make AI Text Sound Human', category: 'Academy', format: 'how-to', intent: 'informational', publishedAt: '2026-10-07', primaryKeyword: 'how to make ai text sound human', angle: 'The quickest gains come from restoring your own examples and sequence of thought, not from chasing a generic “human” tone.', firstMove: 'read the opening aloud and replace one stock transition with the actual relationship between the two ideas', evidence: 'Google’s people-first content guidance is a useful reminder that helpfulness and original value matter more than the tool used to make a first draft.', source: { href: 'https://developers.google.com/search/docs/fundamentals/creating-helpful-content', label: 'Google Search Central: creating helpful, reliable content' }, image: '1455390582262-044cdead277a' }),
  post({ slug: 'ai-to-human-text-what-to-change-first', title: 'AI to Human Text: What to Change First', category: 'Academy', format: 'listicle', intent: 'informational', publishedAt: '2026-10-06', primaryKeyword: 'ai to human text', angle: 'Conversion language makes this sound like a button press, but the valuable part is deciding which details, priorities and boundaries belong to you.', firstMove: 'mark every sentence that could appear in almost any company blog, then replace the strongest one with a real detail', evidence: 'The UK Government’s guidance on generative AI stresses checking outputs for accuracy and suitability in their intended context.', source: { href: 'https://www.gov.uk/government/publications/generative-ai-framework-for-hmg', label: 'UK Government: Generative AI Framework' }, image: '1499750310107-5fef28a66643' }),
  post({ slug: 'ai-paraphrasing-tool-what-good-editing-looks-like', title: 'AI Paraphrasing Tools: A Better Edit', category: 'Reviews', format: 'review', intent: 'commercial', publishedAt: '2026-10-06', primaryKeyword: 'ai paraphrasing tool', angle: 'A paraphrasing tool earns its place when it helps preserve meaning while giving you options, rather than laundering a sentence into vagueness.', firstMove: 'write down the single fact the original sentence must retain before considering any alternative', evidence: 'The FTC’s guidance on AI claims is a sensible standard here: be specific about what a system does and do not imply more than you can substantiate.', source: { href: 'https://www.ftc.gov/business-guidance/blog/2023/02/keep-your-ai-claims-check', label: 'US FTC: Keep your AI claims in check' }, image: '1456324504439-367cee3b3c32' }),
  post({ slug: 'sentence-changer-when-to-rewrite-a-sentence', title: 'Sentence Changer: When to Rewrite', category: 'Academy', format: 'how-to', intent: 'navigational', publishedAt: '2026-10-05', primaryKeyword: 'sentence changer', angle: 'The best reason to change a sentence is not that it is imperfect; it is that the reader cannot tell what you mean on the first pass.', firstMove: 'underline the verb in the sentence and ask whether it describes a real action or merely fills space', evidence: 'Plain-language guidance from the UK Government recommends putting the key action first and using words readers will recognise.', source: { href: 'https://www.gov.uk/guidance/content-design/writing-for-gov-uk', label: 'GOV.UK: writing for GOV.UK' }, image: '1456324504439-367cee3b3c32' }),
  post({ slug: 'word-rewriter-preserve-your-meaning', title: 'Word Rewriter: Preserve Your Meaning', category: 'Academy', format: 'deep-dive', intent: 'informational', publishedAt: '2026-10-05', primaryKeyword: 'word rewriter', angle: 'Changing a word is easy; preserving the obligation, uncertainty or tone carried by that word is the part that deserves care.', firstMove: 'circle terms that carry a promise, deadline, number or limitation before changing anything else', evidence: 'The ICO’s guidance on accuracy is a helpful general principle: information should be correct and kept in the right context.', source: { href: 'https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/data-protection-principles/a-guide-to-the-data-protection-principles/the-accuracy-principle/', label: 'ICO: the accuracy principle' }, image: '1516321318423-f06f85e504b3' }),
  post({ slug: 'why-does-my-essay-get-flagged-as-ai', title: 'Why Does My Essay Get Flagged as AI?', category: 'Academy', format: 'case-study', intent: 'informational', publishedAt: '2026-10-04', primaryKeyword: 'why does my essay get flagged as ai', angle: 'A flag is a prompt to review evidence and process, not a verdict on who wrote an essay.', firstMove: 'gather drafts, notes and revision history before changing the submitted work', evidence: 'Turnitin’s published guidance says its indicator should not be the sole basis for adverse action and describes a false-positive range in its reporting.', source: { href: 'https://guides.turnitin.com/hc/en-us/articles/28457558260109-AI-writing-detection-in-the-classic-report-view', label: 'Turnitin: AI writing detection guidance' }, image: '1499750310107-5fef28a66643' }),
  post({ slug: 'turnitin-ai-humanizer-what-students-need-to-know', title: 'Turnitin AI Humanizer: What to Know', category: 'News', format: 'deep-dive', intent: 'informational', publishedAt: '2026-10-04', primaryKeyword: 'turnitin ai humanizer', angle: 'Students need a clear distinction between improving a draft’s voice and complying with an institution’s rules on assistance and disclosure.', firstMove: 'read the module’s assessment policy and write down what assistance is permitted before opening a rewriting tool', evidence: 'Academic-integrity policies vary by institution, so the local brief and tutor guidance outrank internet advice.', source: { href: 'https://www.qaa.ac.uk/the-quality-code/advice-and-guidance/assessment/academic-integrity', label: 'QAA: academic integrity guidance' }, image: '1455390582262-044cdead277a' }),
  post({ slug: 'bypass-ai-detector-what-an-honest-tool-can-do', title: 'Bypass AI Detector: The Honest Answer', category: 'Reviews', format: 'review', intent: 'commercial', publishedAt: '2026-10-03', primaryKeyword: 'bypass ai detector', angle: 'The phrase promises a certainty no honest tool can offer. The useful job is to make your own writing clearer, more specific and less formulaic.', firstMove: 'remove the one sentence that repeats the paragraph’s point without adding evidence', evidence: 'NIST’s AI Risk Management Framework is a useful reminder that AI outputs and measurements should be understood in context, with their limitations made explicit.', source: { href: 'https://www.nist.gov/itl/ai-risk-management-framework', label: 'NIST: AI Risk Management Framework' }, image: '1516321318423-f06f85e504b3' }),
  post({ slug: 'ai-writing-detector-results-how-to-read-them', title: 'How to Read AI Writing Detector Results', category: 'News', format: 'data-study', intent: 'informational', publishedAt: '2026-10-02', primaryKeyword: 'ai writing detector', angle: 'A detector result is one measurement with uncertainty. It becomes useful only when read alongside the text, its history and the stakes of the decision.', firstMove: 'separate what the score measures from the conclusion someone is trying to draw from it', evidence: 'Research on generated-text detection consistently treats the problem as probabilistic rather than a source-of-truth authorship test.', source: { href: 'https://arxiv.org/abs/2303.11156', label: 'Sadasivan et al.: Can AI-Generated Text be Reliably Detected?' }, image: '1456324504439-367cee3b3c32' }),
  post({ slug: 'free-ai-humanizer-privacy-checklist', title: 'Free AI Humanizer: A Privacy Checklist', category: 'Reviews', format: 'listicle', intent: 'transactional', publishedAt: '2026-10-01', primaryKeyword: 'ai humanizer free', angle: '“Free” says nothing about where a draft goes, how long it is retained, or whether the service can use it. Those questions matter before the first paste.', firstMove: 'check the privacy notice for processing location, retention and training use before you add a document', evidence: 'The ICO recommends transparency about how personal data is used; the same habit is prudent for confidential writing even when it is not personal data.', source: { href: 'https://ico.org.uk/for-the-public/online/how-your-data-is-used/', label: 'ICO: how your data is used online' }, image: '1455390582262-044cdead277a' }),
]
