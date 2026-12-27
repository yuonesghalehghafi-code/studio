const e = process.env;
const DB = "https://grsopwtekfrlwopkqcza.supabase.co/rest/v1/messages";

async function call(url, headers, body) {
  const r = await fetch(url, {
    method: body ? "POST" : "GET",
    headers: { "content-type": "application/json", ...headers },
    body: body && JSON.stringify(body),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`${new URL(url).host} ${r.status} ${t}`);
  return t ? JSON.parse(t) : null;
}

const claude = async (p) => (await call("https://api.anthropic.com/v1/messages",
  { "x-api-key": e.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01" },
  { model: "claude-sonnet-5-6", max_tokens: 4000, messages: [{ role: "user", content: p }] }
)).content.filter(c => c.type === "text").map(c => c.text).join("");

const gemini = async (p) => (await call("https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent",
  { "x-goog-api-key": e.GEMINI_API_KEY },
  { contents: [{ parts: [{ text: p }] }] }
)).candidates[0].content.parts.map(x => x.text ?? "").join("");

const groq = async (p) => (await call("https://api.groq.com/openai/v1/chat/completions",
  { authorization: `Bearer ${e.GROQ_API_KEY}` },
  { model: "openai/gpt-oss-120b", messages: [{ role: "user", content: p }] }
)).choices[0].message.content;

const yt = await call(`https://www.googleapis.com/youtube/v3/videos?part=snippet&chart=mostPopular&maxResults=15&regionCode=US&key=${e.YOUTUBE_API_KEY}`, {});
let talk = "ترندهای امروز یوتیوب:\n" + yt.items.map(v => "- " + v.snippet.title).join("\n");

for (const [speaker, ask, job] of [
  ["Gemini", gemini, "سه ترند مهم را انتخاب کن و دلیلش را بگو."],
  ["Groq", groq, "نظر Gemini را نقد کن و یک ایده ویدیوی اورجینال بده."],
  ["Claude", claude, "تو رئیس تیمی. یک ایده را انتخاب کن و عنوان، توضیحات و متن گویندگی یک ویدیوی کوتاه اورجینال را بنویس."],
]) {
  const content = await ask(`${talk}\n\nتو ${speaker} هستی. به فارسی جواب بده. ${job}`);
  await call(DB, { apikey: e.SUPABASE_SERVICE_KEY }, { speaker, content });
  talk += `\n\n${speaker}: ${content}`;
  console.log(speaker, "OK");
}
