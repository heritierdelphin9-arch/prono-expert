const beninDate = () =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Porto-Novo'
  }).format(new Date());

export default async () => {
  const { SUPABASE_URL, SUPABASE_ANON_KEY } = process.env;

  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    return new Response(
      JSON.stringify({ error: 'Supabase n’est pas configuré.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const today = beninDate();

  const url =
    `${SUPABASE_URL.replace(/\/$/, '')}/rest/v1/daily_ai_reports` +
    `?report_date=eq.${today}&select=report&limit=1`;

  try {
    const response = await fetch(url, {
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`
      }
    });

    const body = await response.text();

    return new Response(body, {
      status: response.status,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store'
      }
    });
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
