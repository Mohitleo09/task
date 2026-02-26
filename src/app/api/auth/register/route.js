import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/lib/models/User';
import { setAuthCookie, signToken } from '@/lib/auth';

export async function POST(req) {
    try {
        await dbConnect();
        const { name, email, password } = await req.json();

        if (!name || !email || !password) {
            return NextResponse.json({ success: false, message: 'Please provide all details' }, { status: 400 });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return NextResponse.json({ success: false, message: 'User already exists' }, { status: 409 });
        }

        console.log('Final check for user creation with:', { name, email });
        const user = new User({ name, email, password });
        console.log('User instance created, calling user.save()...');
        await user.save();
        console.log('User saved successfully');

        const token = signToken(user._id);

        await setAuthCookie(token);

        return NextResponse.json({
            success: true,
            message: 'User registered successfully',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
            },
        });
    } catch (error) {
        console.error('Registration Error:', error);
        return NextResponse.json({ success: false, message: 'Server error', error: error.message }, { status: 500 });
    }
}
