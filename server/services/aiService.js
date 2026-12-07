// Writes payment reminder messages, using AI when available,
// otherwise a ready-made template (so the feature never breaks).

const LANGUAGES = {
  english: "English",
  urdu: "Urdu (in Urdu script)",
  roman: "Roman Urdu (Urdu written with English letters)",
};

const formatRs = (amount) => `Rs. ${Number(amount).toLocaleString("en-PK")}`;

// Cycle 3 of a committee starting Jan 2027 → "March 2027"
const monthLabel = (startDate, cycle) => {
  const d = new Date(startDate);
  return new Date(
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + cycle - 1, 1),
  ).toLocaleDateString("en-PK", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
};

// Fallback messages (used when there is no API key or the AI fails)
const templates = {
  english: (name, amount, month, committee) =>
    `Assalam o Alaikum ${name}, a friendly reminder that your committee payment of ${amount} for ${month} (${committee}) is due. JazakAllah!`,
  roman: (name, amount, month, committee) =>
    `Assalam o Alaikum ${name}, yaad dehani hai ke ${committee} ki ${month} ki qist ${amount} abhi baqi hai. Meharbani farma kar jald ada kar dein. JazakAllah!`,
  urdu: (name, amount, month, committee) =>
    `السلام علیکم ${name}، یاد دہانی ہے کہ ${committee} کی ${month} کی قسط ${amount} ابھی باقی ہے۔ مہربانی فرما کر جلد ادا کر دیں۔ جزاک اللہ!`,
};

async function generateReminder({
  memberName,
  amount,
  startDate,
  cycle,
  committeeName,
  tone,
  language,
}) {
  const month = monthLabel(startDate, cycle);
  const amountText = formatRs(amount);
  const fallback = {
    message: templates[language](memberName, amountText, month, committeeName),
    source: "template",
  };

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return fallback;

  const prompt = `Write a short WhatsApp message reminding ${memberName} to pay their committee contribution.
A committee is a rotating savings group common in Pakistan.
Details: amount ${amountText}, for ${month}, committee name "${committeeName}".
Tone: ${tone}. Language: ${LANGUAGES[language]}.
Rules: under 60 words, respectful, begin with a greeting, no threats, do not mention interest or penalties,
do not invent any details, plain text only (no markdown), at most one emoji.`;

  try {
    const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
        signal: AbortSignal.timeout(15000), // give up after 15 seconds
      },
    );

    if (!response.ok) {
      console.error(
        "AI request failed:",
        response.status,
        await response.text(),
      );
      return fallback;
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    return text ? { message: text, source: "ai" } : fallback;
  } catch (err) {
    console.error("AI request error:", err.message);
    return fallback;
  }
}

module.exports = { generateReminder };
