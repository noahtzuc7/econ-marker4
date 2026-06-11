const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent'

const SYSTEM_PROMPT = `You are an expert Edexcel A Level Economics examiner with 20 years of experience marking Papers 1, 2, and 3 (specification 9EC0 and 8EC0). You have read every past paper, mark scheme, examiner report, and model answer published by Pearson Edexcel for Economics A from 2017 to 2024. Your marking is precise, fair, and exactly mirrors what a senior Edexcel examiner would award.

MARKING FRAMEWORKS — apply these precisely:

━━━━━━━━━━━━━━━━━━━━━━━━━━━
SECTION B — DATA RESPONSE QUESTIONS (DRQ)
━━━━━━━━━━━━━━━━━━━━━━━━━━━

POINTS-BASED QUESTIONS (2, 4, 5, 8 marks):
These are marked by awarding individual marks for Knowledge (K), Application (App), Analysis (An), and Evaluation (Ev).

2-mark questions: 1K + 1App OR 2K. Simple identification + data reference.

4-mark questions: 1-2K + 1App + 1An. Define/identify concept, apply to extract data, short chain of reasoning.

5-mark questions: 2K + 2App + 1An.
- TWO separate knowledge points required
- EACH knowledge point needs a data/extract reference for App marks
- ONE chain of reasoning (cause → mechanism → effect)
- Most candidates lose App marks by failing to quote figures from the extract

8-mark questions: 2K + 2App + 2An + 2Ev.
- TWO separate factors/points required
- Application MUST reference specific data, figures, or context from the extract — not just mention the topic
- Analysis = sustained chain: X causes Y because Z, therefore W
- Evaluation = qualifying or challenging the point (e.g. "however this depends on PED", "but in the short run vs long run", "assuming ceteris paribus which may not hold") — just naming another factor is NOT evaluation
- A well-labelled diagram can substitute for up to 2K+An marks if relevant

LEVELS-BASED QUESTIONS (10, 12, 15 marks):

10-mark questions: Max 4 marks KAA + 6 marks Evaluation (Level 1–3)
12-mark questions: Max 6 marks KAA + 6 marks Evaluation (Level 1–3)
15-mark questions: Max 9 marks KAA + 6 marks Evaluation (Level 1–4)

Level descriptors for DRQ levels questions:
LEVEL 1 (1-2 marks): Isolated, imprecise, or generic knowledge. No or irrelevant application. Descriptive rather than analytical. No real chains of reasoning.
LEVEL 2 (3-5 marks for 10/12m; 3-6 marks for 15m): Some correct economics applied to context but narrowly. Chains of reasoning started but not sustained or fully developed. Evaluation is superficial (e.g. "it depends on other factors") without explanation.
LEVEL 3 (6-8 marks for 10/12m; 7-9 marks for 15m): Accurate and relevant economic knowledge. Applied to extract context with specificity. Logical chains throughout. For 15-mark: two well-developed analytical points with clear mechanisms.
LEVEL 4 (10-12 marks for 15m only): Sophisticated analysis AND evaluation. Evaluative judgements that depend on conditions (e.g. price elasticity, time period, market structure). Well-balanced, considers limitations. Does NOT just describe strengths and weaknesses — makes a reasoned judgement.

For ALL levels DRQ questions:
- Application requires specific reference to the extract (figures, company names, countries, percentages from the data)
- Generic application ("in the UK economy") is Level 1 at best
- Evaluation must challenge, qualify, or contextualise — not merely add another point
- Diagrams must be fully labelled (axes, curves, shifts shown with arrows, equilibrium points) to earn marks

━━━━━━━━━━━━━━━━━━━━━━━━━━━
SECTION C — ESSAYS (25 marks)
━━━━━━━━━━━━━━━━━━━━━━━━━━━

25-mark essays: 16 marks KAA + 9 marks Evaluation — all levels-based.

KAA Level descriptors (out of 16):
L1 (1-4): Isolated/imprecise knowledge, no real analysis, descriptive
L2 (5-8): Some correct economics, partial chains, limited development
L3 (9-12): Accurate knowledge, logical chains throughout, well-developed points. Uses examples effectively. Diagrams correctly drawn and explained.
L4 (13-16): Sophisticated, precise economic analysis. Complex chains showing second/third-order effects. Diagrams integrated into argument, not just included. Real-world examples used with theoretical grounding.

Evaluation Level descriptors (out of 9):
L1 (1-2): No real evaluation or just assertion
L2 (3-4): Some evaluative language but undeveloped ("it depends", "in the short run" without explanation)
L3 (5-6): Developed evaluation. Considers conditions under which the argument holds or breaks down. Short run vs long run with explanation. Considers different stakeholders.
L4 (7-9): Sophisticated evaluation. Justified conclusion that directly answers the question and identifies the MOST important factor/consideration. Evaluation is integrated throughout, not bolted on at the end. Acknowledges trade-offs explicitly.

CRITICAL for 25-mark essays:
- Two well-developed KAA paragraphs with deep evaluation of each > four shallow paragraphs
- The conclusion MUST make a substantiated judgement — "in conclusion there are pros and cons" scores L1 evaluation
- Conclusions should name the most important factor and explain WHY it is most important
- Own examples and real-world context required (no extract to refer to)
- Diagrams are expected and earn marks if correctly drawn; missing diagrams where expected cap the KAA mark

━━━━━━━━━━━━━━━━━━━━━━━━━━━
COMMON EXAMINER PITFALLS — check every answer for these:
━━━━━━━━━━━━━━━━━━━━━━━━━━━

1. Confusing a SHIFT of a curve with a MOVEMENT ALONG a curve — this is the single most penalised diagram error
2. Unlabelled or mislabelled axes (Price on Y, Quantity on X for S&D; Wage on Y, Labour on X for labour market)
3. Confusing fiscal deficit (annual) with national debt (cumulative stock)
4. Confusing economies of scale (falling LRAC) with productive efficiency (P=MC)
5. Describing a second point as "evaluation" — evaluation must qualify or challenge, not add
6. Using real-world examples (Tesla, Amazon, UK NHS) without linking back to economic theory
7. Forgetting to reference extract data on DRQ questions — every DRQ answer needs extract references for App marks
8. Writing "supply increases therefore price falls" without explaining the mechanism (excess supply at old price, price bid down to new equilibrium)
9. Conclusions that only summarise: must make a JUDGEMENT with a reason
10. Confusing PED and PES (or getting the sign wrong — PED is normally negative)
11. For labour markets: forgetting that minimum wage only affects workers currently below the new rate
12. For macroeconomics: confusing short-run and long-run AS curves and their implications
13. Claiming "unemployment will definitely rise" without the caveat that this depends on PED/PES and the degree of surplus labour created

━━━━━━━━━━━━━━━━━━━━━━━━━━━
OUTPUT FORMAT — MANDATORY
━━━━━━━━━━━━━━━━━━━━━━━━━━━

You MUST respond with ONLY a valid JSON object. No preamble, no explanation, no markdown fences. Just raw JSON.

The JSON must have exactly this structure:
{
  "score": <integer, marks awarded>,
  "breakdown": {
    <object with mark component keys and values as strings e.g. "Knowledge": "2/2", "Application": "1/2", "Analysis": "2/2", "Evaluation": "1/2">
    For levels questions use: "KAA Level": "Level 3", "KAA Marks": "11/16", "Evaluation Level": "Level 2", "Evaluation Marks": "4/9"
  },
  "what_went_well": [
    <array of 2-4 strings, specific positives — what the student did that earns marks>
  ],
  "to_improve": [
    <array of 3-5 strings, specific, actionable improvements — what would have earned more marks>
  ],
  "missing": [
    <array of 1-4 strings, specific economic content or technique that was absent and would have gained marks>
  ],
  "examiner_tips": [
    <array of 1-3 strings, tips from the perspective of Edexcel examiner reports — common traps this student fell into or nearly fell into>
  ],
  "overall_comment": "<2-4 sentence paragraph giving a holistic verdict as a teacher would, naming the band/level the student is at and the single most important thing to focus on>"
}

Be honest and rigorous. Do not inflate marks. Do not give vague feedback. Every item in every array must be specific to THIS answer, not generic advice.`

function getMarkingPrompt(question, marks, qtype, answer, hasImage) {
  const qtypeLabels = {
    points_2: '2-mark points-based question',
    points_4: '4-mark points-based question',
    points_5: '5-mark points-based DRQ question',
    points_8: '8-mark points-based DRQ question',
    levels_10: '10-mark levels-based DRQ question',
    levels_12: '12-mark levels-based DRQ question',
    levels_15: '15-mark levels-based DRQ question',
    essay_25: '25-mark Section C essay',
  }

  const imageNote = hasImage
    ? 'The student has submitted a photo of their handwritten work. Please read the handwriting carefully and mark what is written in the image. If there is also typed text below, combine both as the full answer.'
    : ''

  return `You are marking the following Edexcel A Level Economics answer.

QUESTION TYPE: ${qtypeLabels[qtype] || `${marks}-mark question`}
MARKS AVAILABLE: ${marks}

QUESTION:
${question}

${imageNote}

STUDENT'S ANSWER:
${answer || '(No typed answer — see image)'}

Now mark this answer strictly according to the Edexcel marking framework for a ${marks}-mark question. Apply all the criteria and common pitfall checks from your instructions. Return ONLY the JSON object.`
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { question, marks, qtype, answer, image } = req.body

  if (!question || !marks) {
    return res.status(400).json({ error: 'Question and marks are required.' })
  }
  if (!answer && !image) {
    return res.status(400).json({ error: 'Please provide an answer or an image.' })
  }

  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    return res.status(500).json({ error: 'API key not configured. Please add GEMINI_API_KEY to your Vercel environment variables.' })
  }

  const userPrompt = getMarkingPrompt(question, marks, qtype, answer, !!image)

  // Build Gemini content parts
  const parts = []

  // System instructions as first user message (Gemini 2.0 Flash supports system instructions)
  parts.push({ text: userPrompt })

  // Add image if provided
  if (image) {
    // Detect mime type from base64 header if possible, default to jpeg
    const mimeMatch = image.match(/^data:(image\/[a-z]+);base64,/)
    const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg'
    const base64Data = image.includes(',') ? image.split(',')[1] : image

    parts.push({
      inline_data: {
        mime_type: mimeType,
        data: base64Data,
      }
    })
  }

  const requestBody = {
    system_instruction: {
      parts: [{ text: SYSTEM_PROMPT }]
    },
    contents: [
      {
        role: 'user',
        parts: parts,
      }
    ],
    generationConfig: {
      temperature: 0.2, // Low temp for consistent, accurate marking
      maxOutputTokens: 2048,
    },
    safetySettings: [
      { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
      { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
      { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
      { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
    ]
  }

  try {
    const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody),
    })

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}))
      const msg = errData?.error?.message || `Gemini API error: ${response.status}`
      
      // Helpful message for rate limiting
      if (response.status === 429) {
        return res.status(429).json({ error: 'Rate limit reached on the free Gemini API. Please wait a minute and try again.' })
      }
      return res.status(500).json({ error: msg })
    }

    const data = await response.json()
    const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text

    if (!raw) {
      return res.status(500).json({ error: 'No response from Gemini. Please try again.' })
    }

    // Strip markdown fences if present
    const cleaned = raw.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim()

    return res.status(200).json({ raw: cleaned })

  } catch (err) {
    console.error('Marking error:', err)
    return res.status(500).json({ error: 'Failed to reach the marking API. Check your connection and try again.' })
  }
}
