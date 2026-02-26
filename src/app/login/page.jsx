'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function Login() {
    const [formData, setFormData] = useState({ identifier: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const res = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.message || 'Login failed');

            router.push('/dashboard');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-white flex flex-col justify-center items-center p-6 font-sans">
            <div className="w-full max-w-sm">
                <div className="mb-10">
                    <h1 className="text-xl font-medium text-gray-900 mb-1">Sign in</h1>
                    <p className="text-sm text-gray-400">Welcome back. Enter your credentials.</p>
                </div>

                <form className="space-y-5" onSubmit={handleSubmit}>
                    <div className="space-y-1.5">
                        <label className="text-[13px] text-gray-400 font-medium">Email or Name</label>
                        <input
                            type="text"
                            required
                            value={formData.identifier}
                            onChange={(e) => setFormData({ ...formData, identifier: e.target.value })}
                            className="w-full border-gray-200 focus:border-gray-900 rounded-md h-11 transition-all px-3 text-[14px] outline-none"
                            placeholder="Enter your email or name"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[13px] text-gray-400 font-medium">Password</label>
                        <input
                            type="password"
                            required
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            className="w-full border-gray-200 focus:border-gray-900 rounded-md h-11 transition-all px-3 text-[14px] outline-none"
                            placeholder="Enter your password"
                        />
                    </div>

                    {error && (
                        <div className="text-xs text-red-500 py-1">
                            {error}
                        </div>
                    )}

                    <div className="pt-2">
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-2.5 bg-gray-900 text-white text-sm font-medium rounded-md hover:bg-black transition-all disabled:opacity-50"
                        >
                            {loading ? 'Signing in...' : 'Sign in'}
                        </button>
                    </div>
                </form>

                <div className="mt-8 pt-6 border-t border-gray-100">
                    <Link href="/register" className="text-sm text-gray-400 hover:text-gray-900 transition-colors inline-block w-full text-center">
                        Don't have an account? Create one
                    </Link>
                </div>
            </div>
        </div>
    );
}
