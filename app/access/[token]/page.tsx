import { Metadata } from 'next';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { AccessGranted } from './AccessGranted';

interface Props {
  params: Promise<{ token: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { token } = await params;
  return {
    title: 'Access to content',
    description: 'Your access to Helena Mimi content',
    robots: { index: false, follow: false },
  };
}

async function verifyToken(token: string) {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return false;
  }
  
  try {
    const { createClient } = await import('@supabase/supabase-js');
    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    const { data, error } = await supabaseAdmin
      .from('access_tokens')
      .select('*')
      .eq('token', token)
      .single();

    if (error || !data) return false;

    const now = new Date();
    const expiresAt = new Date(data.expires_at);

    // Token expiré OU déjà consommé → refusé (accès à usage unique)
    if (now > expiresAt || data.is_used) return false;

    // Marquer le token comme consommé
    await supabaseAdmin
      .from('access_tokens')
      .update({ is_used: true })
      .eq('id', data.id);

    return true;
  } catch {
    return false;
  }
}

export default async function AccessPage({ params }: Props) {
  const { token } = await params;

  const isValid = await verifyToken(token);
  if (!isValid) {
    redirect('/');
  }

  // Set cookie for future visits
  const cookieStore = await cookies();
  cookieStore.set('access_token', token, {
    httpOnly: false,
    secure: true,
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 30,
    path: '/',
  });

  return <AccessGranted />;
}