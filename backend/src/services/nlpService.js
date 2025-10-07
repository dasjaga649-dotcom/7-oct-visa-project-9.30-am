const OpenAI = require('openai');
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

/**
 * parseQuery -> { country, visaType, intent }
 * Basic prompt-based extraction. In production use a fine-tuned model or robust NER.
 */
async function parseQuery(text) {
  const prompt = `Extract country and visa type from this user query. Return JSON: {"country":"...", "visaType":"...", "intent":"..."}.
User query: "${text}"`;

  const resp = await client.chat.completions.create({
    model: 'gpt-4o-mini', // placeholder, change to an available model
    messages: [{ role: 'user', content: prompt }],
    max_tokens: 150
  });
  const reply = resp.choices?.[0]?.message?.content || '{}';
  try {
    return JSON.parse(reply);
  } catch (e) {
    // fallback: naive regex
    const countryMatch = text.match(/\b(japan|usa|united states|china|singapore|thailand|u[ae]a|india)\b/i);
    const visaMatch = text.match(/\b(tourist|student|work|business|transit|visit)\b/i);
    return { country: countryMatch?.[0] || null, visaType: visaMatch?.[0] || null, intent: 'apply' };
  }
}

module.exports = { parseQuery };
