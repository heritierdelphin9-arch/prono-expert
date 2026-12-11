const beninDate = () => new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Africa/Porto-Novo'
}).format(new Date());

export default async () => {
  const {
    SPORTS_DATA_URL,
    SPORTS_DATA_API_KEY,
    OPENAI_API_KEY,
    SUPABASE_URL,
    SUPABASE_SERVICE_ROLE_KEY,
    OPENAI_MODEL
  } = process.env;

  const missing = [
    !SPORTS_DATA_URL && 'SPORTS_DATA_URL',
    !SPORTS_DATA_API_KEY && 'SPORTS_DATA_API_KEY',
    !OPENAI_API_KEY && 'OPENAI_API_KEY',
    !SUPABASE_URL && 'SUPABASE_URL',
    !SUPABASE_SERVICE_ROLE_KEY && 'SUPABASE_SERVICE_ROLE_KEY'
  ].filter(Boolean);

  if (missing.length) {
    throw new Error(`Variables Netlify manquantes : ${missing.join(', ')}`);
  }

  const today = beninDate();
  const base = SPORTS_DATA_URL.replace(/\/$/, '');
  const sportsUrl = new URL(base);

  sportsUrl.searchParams.set('date', today);
  sportsUrl.searchParams.set('timezone', 'Africa/Porto-Novo');

  const sportsResponse = await fetch(sportsUrl, {
    headers: { 'x-apisports-key': SPORTS_DATA_API_KEY }
  });

  const sportsJson = await sportsResponse.json();

  if (!sportsResponse.ok || (sportsJson.errors && Object.keys(sportsJson.errors).length)) {
    throw new Error(`API-Sports : ${JSON.stringify(sportsJson.errors || sportsJson).slice(0, 1200)}`);
  }

  const rawFixtures = Array.isArray(sportsJson.response) ? sportsJson.response : [];

  const fixtures = rawFixtures.map(m => ({
    sport: 'Football',
    competition: m.league?.name || 'Compétition inconnue',
    country: m.league?.country || '',
    home: m.teams?.home?.name || 'Équipe inconnue',
    away: m.teams?.away?.name || 'Équipe inconnue',
    kickoff: m.fixture?.date || null,
    status: m.fixture?.status?.short || 'NS'
  }));

  let report;

  if (!fixtures.length) {
    report = {
      generated_at: new Date().toISOString(),
      matches: [],
      message: `Aucun match de football trouvé pour le ${today}.`
    };
  } else {
    const prompt = `Tu es un analyste prudent de football. Analyse uniquement les rencontres ci-dessous. N'invente ni résultats, ni statistiques, ni forme récente qui ne figurent pas dans les données. Si les données sont insuffisantes, dis-le clairement et propose une analyse limitée. Pour chaque match, produis 1 à 3 marchés possibles avec une probabilité estimative raisonnable, sans jamais garantir un gain. Réponds uniquement en JSON valide, sans markdown, avec cette structure : {"generated_at":"ISO date","matches":[{"sport":"Football","competition":"","home":"","away":"","kickoff":"","analysis":"","markets":[{"name":"","estimated_probability":50}],"risk_note":""}]}. Rencontres : ${JSON.stringify(fixtures)}`;

    const aiResponse = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${OPENAI_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: OPENAI_MODEL || 'gpt-4.1-mini',
        input: prompt
      })
    });

    const aiJson = await aiResponse.json();

    if (!aiResponse.ok) {
      throw new Error(`OpenAI : ${JSON.stringify(aiJson).slice(0, 1500)}`);
    }

    const outputText = aiJson.output?.flatMap(x => x.content || [])
      .find(x => x.type === 'output_text')?.text;

    if (!outputText) {
      throw new Error('OpenAI n’a retourné aucun texte exploitable.');
    }

    const cleaned = outputText.trim()
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/, '');

    report = JSON.parse(cleaned);
    report.generated_at ||= new Date().toISOString();
  }

  const saveResponse = await fetch(
    `${SUPABASE_URL.replace(/\/$/, '')}/rest/v1/daily_ai_reports?on_conflict=report_date`,
    {
      method: 'POST',
      headers: {
        apikey: SUPABASE_SERVICE_ROLE_KEY,
        Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=minimal'
      },
      body: JSON.stringify({
        report_date: today,
        report
      })
    }
  );

  if (!saveResponse.ok) {
    throw new Error(`Supabase : ${await saveResponse.text()}`);
  }

  return new Response(
    JSON.stringify({ ok: true, date: today, matches: fixtures.length }),
    { headers: { 'Content-Type': 'application/json' } }
  );
};

export const config = { schedule: '0 5 * * *' };
