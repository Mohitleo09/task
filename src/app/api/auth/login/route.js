import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/lib/models/User';
import { setAuthCookie, signToken } from '@/lib/auth';

export async function POST(req) {
    try {
        await dbConnect();
        const { identifier, password } = await req.json();

        if (!identifier || !password) {
            return NextResponse.json({ success: false, message: 'Invalid credentials' }, { status: 400 });
        }

        // Find user by email or name
        const user = await User.findOne({
            $or: [
                { email: identifier.toLowerCase() },
                { name: { $regex: `^${identifier}$`, $options: 'i' } }
            ]
        }).select('+password');

        if (!user || !(await user.comparePassword(password, user.password))) {
            return NextResponse.json({ success: false, message: 'Invalid credentials' }, { status: 401 });
        }

        const token = signToken(user._id);

        await setAuthCookie(token);

        return NextResponse.json({
            success: true,
            message: 'Logged in successfully',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
            }
        });

    } catch (error) {
        console.error('Login Error:', error);
        return NextResponse.json({ success: false, message: 'Server error', error: error.message }, { status: 500 });
    }
}
