import { getGeminiApiKey, isGeminiConfigured } from './env';

const GEMINI_ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

const SYSTEM_PROMPT = `You are Bijli Buddy, a Karachi electricity bill analyst.
Analyze the uploaded electricity bill image (e.g., K-Electric or Pakistani utility bill) and return ONLY valid JSON with this exact structure:
{
  "provider": "string (e.g. K-Electric)",
  "billingMonth": "string (e.g. June 2026)",
  "unitsConsumed": number,
  "consumerStatus": "string (e.g. Protected <=200 or Non-Protected)",
  "peakUnits": number,
  "offPeakUnits": number,
  "totalPayable": number,
  "dueDate": "string",
  "breakdown": {
    "baseEnergy": number,
    "fuelAndQta": number,
    "fixedCharges": number,
    "taxesAndDuty": number
  },
  "riskLevel": "low | medium | high | critical",
  "summaries": {
    "en": "2-3 clear sentences explaining why the bill is this amount and how to reduce it next month.",
    "romanUrdu": "Same 2-3 sentences in simple conversational Roman Urdu for a Karachi household.",
    "urdu": "Same 2-3 sentences in clear, simple Urdu script."
  },
  "topActions": [
    "Actionable step 1 with estimated unit or PKR impact",
    "Actionable step 2",
    "Actionable step 3"
  ]
}
If any field is illegible on the photo, estimate conservatively from visible totals and note it in the summary.`;

/**
 * Converts a browser File to base64 payload for Gemini multimodal generateContent.
 */
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve(base64);
    };
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.readAsDataURL(file);
  });
}

export async function analyzeBillWithGemini(file) {
  if (!isGeminiConfigured) {
    throw new Error('Gemini API key is not configured in .env.');
  }

  const base64Data = await fileToBase64(file);
  const apiKey = getGeminiApiKey();

  const response = await fetch(`${GEMINI_ENDPOINT}?key=${encodeURIComponent(apiKey)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            { text: SYSTEM_PROMPT },
            {
              inline_data: {
                mime_type: file.type || 'image/jpeg',
                data: base64Data,
              },
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(
      `Gemini request failed (${response.status}). ${errText ? 'Check API key or try a sample bill.' : ''}`
    );
  }

  const payload = await response.json();
  const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error('Gemini returned an empty response. Try a clearer photo or sample bill.');
  }

  const parsed = JSON.parse(rawText);
  return {
    id: `scan-${Date.now()}`,
    ...parsed,
  };
}
