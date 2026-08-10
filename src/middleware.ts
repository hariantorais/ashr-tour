import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

const rateLimitMap = new Map<string, { count: number; lastReset: number }>();

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  // 1. Injeksi Security Headers
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=()'
  );

  // 2. Rate Limiting untuk Alur Public /daftar
  if (
    request.nextUrl.pathname.startsWith('/daftar') &&
    request.method === 'POST'
  ) {
    const ip = request.headers.get('x-forwarded-for') || '127.0.0.1';
    const now = Date.now();
    const windowMs = 60 * 60 * 1000; // 1 Jam
    const maxRequests = 10;

    const userRate = rateLimitMap.get(ip) || { count: 0, lastReset: now };

    if (now - userRate.lastReset > windowMs) {
      userRate.count = 1;
      userRate.lastReset = now;
    } else {
      userRate.count += 1;
    }

    rateLimitMap.set(ip, userRate);

    if (userRate.count > maxRequests) {
      return new NextResponse(
        JSON.stringify({
          success: false,
          message:
            'Terlalu banyak percobaan pendaftaran (429 Too Many Requests). Silakan coba lagi nanti.',
        }),
        { status: 429, headers: { 'content-type': 'application/json' } }
      );
    }
  }

  // 3. Supabase Auth Route Protection
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          response = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isAdminRoute = request.nextUrl.pathname.startsWith('/admin');
  const isLoginPage = request.nextUrl.pathname === '/admin/login';

  // Proteksi QC-6.1: Non-admin mencoba mengakses rute /admin/*
  if (isAdminRoute && !isLoginPage && !user) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = '/admin/login';
    redirectUrl.searchParams.set('redirectedFrom', request.nextUrl.pathname);
    return NextResponse.redirect(redirectUrl);
  }

  // Jika sudah terautentikasi dan mencoba buka /admin/login, alihkan ke dashboard
  if (isLoginPage && user) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = '/admin/dashboard';
    return NextResponse.redirect(redirectUrl);
  }

  return response;
}

export const config = {
  matcher: ['/admin/:path*', '/daftar/:path*'],
};
