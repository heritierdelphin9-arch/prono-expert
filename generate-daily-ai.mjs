const headers = (key) => ({
  apikey: key,
  Authorization: `Bearer ${key}`,
  "Content-Type": "application/json",
});

export default async () => {
  const {
    SPORTS_DATA_URL,
    SPORTS_DATA_API_KEY,
    OPENAI_API_KEY,
    SUPABASE_URL,
    SUPABASE_SERVICE_ROLE_KEY,
  } = process.env;

  if (!SPORTS_DATA_URL || !OPENAI_API_KEY || !SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    console.error("Missing SPORTS_DATA_URL, OPENAI_API_KEY, SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
    return;
  }

  const sportsResponse = await fetch(SPORTS_DATA_URL, {
    headers: SPORTS_DATA_API_KEY ? { Authorization: `Bearer ${SPORTS_DATA_API_KEY}` } : {},
  });
  if (!sportsResponse.ok) throw new Error(`Sports provider error: ${sportsResponse.status}`);
  const sportsJson = await sportsResponse.json();
  const fixtures = Array.isArray(sportsJson) ? sportsJson : sportsJson.fixtures;
  if (!Array.isArray(fixtures)) throw new Error("SPORTS_DATA_URL must return an array or { fixtures: [...] }");

  const prompt = [
    "Analyse les rencontres sportives fournies en français.",
    "Ne fabrique aucune statistique ni information absente des données.",
    "Pour chaque rencontre, donne sport, compétition, équipes, analyse concise, marchés prudents à étudier et probabilités estimatives en pourcentage.",
    "Précise les incertitudes et rappelle qu'aucun pronostic n'est garanti.",
    "Retourne uniquement un JSON valide avec la forme {generated_at, matches:[{sport,competition,home,away,analysis,markets:[{name,estimated_probability}],risk_note}]}",
    "Rencontres:", JSON.stringify(fixtures),
  ].join("\n");

  const aiResponse = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: { Authorization: `Bearer ${OPENAI_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
      input: prompt,
    }),
  });
  if (!aiResponse.ok) throw new Error(`OpenAI error: ${aiResponse.status} ${await aiResponse.text()}`);
  const aiJson = await aiResponse.json();
  const outputText = aiJson.output?.flatMap(x => x.content || []).find(x => x.type === "output_text")?.text;
  if (!outputText) throw new Error("No text returned by OpenAI");
  const report = JSON.parse(outputText);

  const today = new Date().toISOString().slice(0, 10);
  const saveResponse = await fetch(`${SUPABASE_URL}/rest/v1/daily_ai_reports`, {
    method: "POST",
    headers: {
      ...headers(SUPABASE_SERVICE_ROLE_KEY),
      Prefer: "resolution=merge-duplicates,return=minimal",
    },
    body: JSON.stringify({ report_date: today, report }),
  });
  if (!saveResponse.ok) throw new Error(`Supabase save error: ${saveResponse.status} ${await saveResponse.text()}`);
  console.log(`Saved AI report for ${today}`);
};

export const config = { schedule: "0 5 * * *" };
