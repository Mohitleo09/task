import { NextResponse } from 'next/server';

export function middleware(request) {
    const token = request.cookies.get('token')?.value;
    const { pathname } = request.nextUrl;

    // Protect dashboard and api/tasks
    if (pathname.startsWith('/dashboard') || pathname.startsWith('/api/tasks')) {
        if (!token) {
            if (pathname.startsWith('/api')) {
                return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
            }
            return NextResponse.redirect(new URL('/login', request.url));
        }
    }

    // Redirect to dashboard if already logged in and trying to access login/register
    if (pathname === '/login' || pathname === '/register' || pathname === '/') {
        if (token) {
            return NextResponse.redirect(new URL('/dashboard', request.url));
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: ['/dashboard/:path*', '/login', '/register', '/', '/api/tasks/:path*'],
};
