import { NextRequest, NextResponse } from 'next/server';

// Lookup public d'une demande de validation par ID joueur.
// Utilise la clé service role (bypass RLS) car les visiteurs ne
// peuvent pas lire validation_requests / access_tokens directement.
export async function GET(request: NextRequest) {
  const playerId = request.nextUrl.searchParams.get('playerId');

  if (!playerId || playerId.length !== 4) {
    return NextResponse.json({ request: null }, { status: 400 });
  }

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json({ request: null });
  }

  try {
    const { createClient } = await import('@supabase/supabase-js');
    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    const { data, error } = await supabaseAdmin
      .from('validation_requests')
      .select('*')
      .eq('player_id', playerId)
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (error || !data) {
      return NextResponse.json({ request: null });
    }

    // On ne renvoie que les champs nécessaires au suivi
    const result: Record<string, unknown> = {
      id: data.id,
      first_name: data.first_name,
      last_name: data.last_name,
      country: data.country,
      platform: data.platform,
      status: data.status,
      created_at: data.created_at,
    };

    // Si approuvée, on joint le token d'accès
    if (data.status === 'approved') {
      const { data: tokenData } = await supabaseAdmin
        .from('access_tokens')
        .select('token')
        .eq('request_id', data.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (tokenData) result.access_token = tokenData.token;
    }

    return NextResponse.json({ request: result });
  } catch {
    return NextResponse.json({ request: null });
  }
}
