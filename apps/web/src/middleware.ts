import { NextResponse, type NextRequest } from 'next/server';
import { approvedLogo } from './lib/approved-logo';

export function middleware(request: NextRequest) {
  return approvedLogo(request.nextUrl.pathname) ? NextResponse.next() : new NextResponse(null, { status: 404 });
}

export const config = { matcher: ['/logos/companies/:path*', '/images/hero-coder.jpg'] };
