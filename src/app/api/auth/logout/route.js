import { NextResponse } from 'next/server';
import { clearAuthCookie } from '@/lib/auth';

export async function POST() {
    await clearAuthCookie();
    return NextResponse.json({ success: true, message: 'Logged out successfully' });
}

export async function GET() {
    const authStatus = await import('@/lib/auth').then(m => m.getAuthUser());
    if (authStatus) {
        return NextResponse.json({ loggedIn: true });
    }
    return NextResponse.json({ loggedIn: false }, { status: 401 });
}
