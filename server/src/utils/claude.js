const MODEL = "claude-sonnet-4-6";
const ANTHROPIC_URL = "https://api.anthropic.com/v1/messages";

async function callClaude({ system, content, maxTokens = 3000 }) {
  const res = await fetch(ANTHROPIC_URL, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01"
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: maxTokens,
      system,
      messages: [{ role: "user", content }]
    })
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Claude API error ${res.status}: ${text}`);
  }
  const data = await res.json();
  const textBlock = data.content.find((b) => b.type === "text");
  if (!textBlock) throw new Error("No text content returned from Claude.");
  return textBlock.text;
}

function extractJson(text) {
  const cleaned = text.replace(/```json\s*|```\s*/g, "").trim();
  return JSON.parse(cleaned);
}

const RESUME_SYSTEM = `You extract structured candidate profile data from resume text.
Return ONLY valid JSON, no prose, no markdown fences, matching this shape exactly
(use empty string "" or empty array [] for anything not found — never omit keys):

{
  "personal": {
    "firstName": "", "lastName": "", "email": "", "phone": "",
    "addressLine": "", "city": "", "state": "", "zip": "", "country": "",
    "linkedin": "", "website": "", "github": ""
  },
  "summary": "",
  "experience": [
    { "company": "", "title": "", "location": "", "startDate": "", "endDate": "",
      "current": false, "description": "" }
  ],
  "education": [
    { "school": "", "degree": "", "fieldOfStudy": "", "startDate": "", "endDate": "", "gpa": "" }
  ],
  "skills": [],
  "certifications": []
}`;

const FIELDS_SYSTEM = `You fill out job application forms using a candidate's profile data.
You will receive:
1. "fields": a list of form fields detected on a page (id, label, type, and options for selects/radios)
2. "profile": the candidate's structured resume data

Return ONLY a JSON array, no prose, no markdown fences, in this shape:
[{ "id": "<field id>", "value": "<string to fill, or exact option value/text for select/radio>" }]

Rules:
- Only include fields you're confident about. Skip fields you can't confidently map.
- For selects/radios, use the exact option text or value provided — never invent an option.
- For dates, match the format implied by the field label/placeholder, otherwise use YYYY-MM-DD.
- Never guess sensitive fields (race, disability, veteran status, gender) unless the profile explicitly contains that data.
- Never fabricate data not present in the profile.`;

export async function parseResume(resumeText) {
  const raw = await callClaude({
    system: RESUME_SYSTEM,
    content: `Resume text:\n\n${resumeText}`,
    maxTokens: 3000
  });
  return extractJson(raw);
}

export async function mapFieldsToProfile(fields, profile) {
  const raw = await callClaude({
    system: FIELDS_SYSTEM,
    content: JSON.stringify({ fields, profile }),
    maxTokens: 3000
  });
  return extractJson(raw);
}
