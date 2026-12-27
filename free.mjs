const e = process.env;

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

const rss = await fetch("https://trends.google.com/trending/rss?geo=US");
if (!rss.ok) throw new Error("trends " + rss.status);
const titles = [...(await rss.text()).matchAll(/<title>(.*?)<\/title>/g)].slice(1, 16).map(m => m[1]);
let talk = "موضوع‌های ترند امروز در گوگل:\n" + titles.join("\n");

for (const [speaker, job] of [
  ["Analyst", "سه موضوع مناسب ویدیو را انتخاب کن."],
  ["Critic", "انتخاب‌ها را نقد کن و یک ایده اورجینال بده."],
  ["Boss", "تصمیم بگیر و عنوان، توضیحات و متن گویندگی ویدیوی کوتاه را بنویس. خبر نساز."],
]) {
  const content = await chat(`${talk}\n\nنقش تو: ${speaker}. به فارسی جواب بده. ${job}`);
  const r = await fetch("https://grsopwtekfrlwopkqcza.supabase.co/rest/v1/messages", {
    method: "POST",
    headers: { "content-type": "application/json", apikey: e.SUPABASE_SERVICE_KEY },
    body: JSON.stringify({ speaker, content }),
  });
  if (!r.ok) throw new Error(await r.text());
  talk += `\n\n${speaker}: ${content}`;
  console.log(speaker, content);
}
