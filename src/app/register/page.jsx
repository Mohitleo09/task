'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function Register() {
    const [formData, setFormData] = useState({ name: '', email: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const validatePassword = (pass) => {
        const hasUpper = /[A-Z]/.test(pass);
        const hasNumber = /[0-9]/.test(pass);
        const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(pass);
        const isLongEnough = pass.length >= 6;
        return hasUpper && hasNumber && hasSpecial && isLongEnough;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!validatePassword(formData.password)) {
            setError('Password must be at least 6 characters and include one uppercase letter, one number, and one special character.');
            return;
        }

        setLoading(true);

        try {
            const res = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.message || 'Registration failed');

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
                    <h1 className="text-xl font-medium text-gray-900 mb-1">Create Account</h1>
                    <p className="text-sm text-gray-400">Join the workspace to start managing tasks.</p>
                </div>

                <form className="space-y-5" onSubmit={handleSubmit}>
                    <div className="space-y-1.5">
                        <label className="text-[13px] text-gray-400 font-medium">Full Name</label>
                        <input
                            type="text"
                            required
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className="w-full border-gray-200 focus:border-gray-900 rounded-md h-11 transition-all px-3 text-[14px] outline-none"
                            placeholder="Enter your name"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[13px] text-gray-400 font-medium">Email Address</label>
                        <input
                            type="email"
                            required
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            className="w-full border-gray-200 focus:border-gray-900 rounded-md h-11 transition-all px-3 text-[14px] outline-none"
                            placeholder="Enter your email"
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
                        <p className="text-[11px] text-black mt-1 leading-tight">
                            Use minimum 6 chars with uppercase, number, and special.
                        </p>
                    </div>

                    {error && (
                        <div className="text-xs text-red-500 py-1 leading-tight">
                            {error}
                        </div>
                    )}

                    <div className="pt-2">
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-2.5 bg-gray-900 text-white text-sm font-medium rounded-md hover:bg-black transition-all disabled:opacity-50"
                        >
                            {loading ? 'Creating...' : 'Create account'}
                        </button>
                    </div>
                </form>

                <div className="mt-8 pt-6 border-t border-gray-100">
                    <Link href="/login" className="text-sm text-gray-400 hover:text-gray-900 transition-colors inline-block w-full text-center">
                        Already have an account? Sign in
                    </Link>
                </div>
            </div>
        </div>
    );
}
