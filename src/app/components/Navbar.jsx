'use client';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function Navbar({ user, loading }) {
    const router = useRouter();

    const handleLogout = async () => {
        try {
            await fetch('/api/auth/logout', { method: 'POST' });
            router.push('/login');
        } catch (err) {
            console.error('Logout failed', err);
        }
    };

    return (
        <nav className="border-b border-gray-100 bg-white sticky top-0 z-50">
            <div className="max-w-6xl mx-auto px-10 h-14 flex items-center gap-10">

                {/* Right: Actions */}
                <div className="flex-shrink-0 ml-auto h-10 flex items-center">
                    {!loading && (
                        user ? (
                            <button
                                onClick={handleLogout}
                                className="text-sm font-medium text-gray-400 hover:text-gray-900 transition-colors"
                            >
                                Sign out
                            </button>
                        ) : (
                            <div className="flex items-center gap-6">
                                <Link href="/login" className="text-sm text-gray-400 hover:text-gray-900 transition-colors">
                                    Sign in
                                </Link>
                                <Link href="/register" className="text-sm font-medium bg-gray-900 text-white px-5 py-2 rounded-md hover:bg-black transition-all">
                                    Get started
                                </Link>
                            </div>
                        )
                    )}
                </div>
            </div>
        </nav>
    );
}
