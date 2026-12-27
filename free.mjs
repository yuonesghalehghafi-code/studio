const e = process.env;
const order = e.ORDER || "Make a Roblox YouTube Short";

async function chat(prompt) {
  const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${e.GROQ_API_KEY}` },
    body: JSON.stringify({ model: "openai/gpt-oss-120b", messages: [{ role: "user", content: prompt }] }),
  });
  const d = await r.json();
  if (!r.ok) throw new Error(JSON.stringify(d));
  return d.choices[0].message.content;
}

let talk = `Boss's order: ${order}`;
for (const [speaker, job] of [
  ["Analyst", "Suggest 3 short video ideas."],
  ["Critic", "Critique them and pick the best one."],
  ["Boss", "Write the title, 5 hashtags and a 30-second script."],
]) {
  const content = await chat(`${talk}\n\nYou are the ${speaker}. ${job} Write in English. Never invent facts, numbers or news.`);
  const r = await fetch("https://grsopwtekfrlwopkqcza.supabase.co/rest/v1/messages", {
    method: "POST",
    headers: { "content-type": "application/json", apikey: e.SUPABASE_SERVICE_KEY },
    body: JSON.stringify({ speaker, content }),
  });
  if (!r.ok) throw new Error(await r.text());
  talk += `\n\n${speaker}: ${content}`;
}
