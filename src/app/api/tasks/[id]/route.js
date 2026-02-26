import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Task from '@/lib/models/Task';
import { getAuthUser, decryptPayload, encryptPayload } from '@/lib/auth';

export async function GET(req, { params }) {
    try {
        const { id } = await params; // Next.js 15+ requirement: await params
        await dbConnect();
        const userId = await getAuthUser();

        if (!userId) {
            return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
        }

        const task = await Task.findOne({ _id: id, user: userId });

        if (!task) {
            return NextResponse.json({ success: false, message: 'Task not found' }, { status: 404 });
        }

        return NextResponse.json({
            success: true,
            data: task,
            encryptedData: encryptPayload(task)
        });
    } catch (error) {
        return NextResponse.json({ success: false, message: 'Server error', error: error.message }, { status: 500 });
    }
}

export async function PUT(req, { params }) {
    try {
        const { id } = await params; // Next.js 15+ requirement: await params
        await dbConnect();
        const userId = await getAuthUser();

        if (!userId) {
            return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
        }

        let body = await req.json();

        // Support decryption for PUT requests too
        if (body.encryptedData) {
            body = decryptPayload(body.encryptedData);
        }

        const { title, description, status } = body;

        // Fix Mongoose deprecation warning: use returnDocument: 'after' instead of new: true
        const task = await Task.findOneAndUpdate(
            { _id: id, user: userId },
            { title, description, status },
            { returnDocument: 'after', runValidators: true }
        );

        if (!task) {
            return NextResponse.json({ success: false, message: 'Task not found' }, { status: 404 });
        }

        return NextResponse.json({
            success: true,
            data: task,
            encryptedData: encryptPayload(task)
        });
    } catch (error) {
        return NextResponse.json({ success: false, message: 'Server error', error: error.message }, { status: 500 });
    }
}

export async function DELETE(req, { params }) {
    try {
        const { id } = await params; // Next.js 15+ requirement: await params
        await dbConnect();
        const userId = await getAuthUser();

        if (!userId) {
            return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
        }

        const task = await Task.findOneAndDelete({ _id: id, user: userId });

        if (!task) {
            return NextResponse.json({ success: false, message: 'Task not found' }, { status: 404 });
        }

        return NextResponse.json({ success: true, message: 'Task deleted successfully' });
    } catch (error) {
        return NextResponse.json({ success: false, message: 'Server error', error: error.message }, { status: 500 });
    }
}
