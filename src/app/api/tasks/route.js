import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Task from '@/lib/models/Task';
import { getAuthUser, encryptPayload, decryptPayload } from '@/lib/auth';

export async function GET(req) {
    try {
        await dbConnect();
        const userId = await getAuthUser();

        if (!userId) {
            return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
        }

        const userObjectId = new mongoose.Types.ObjectId(userId);

        const { searchParams } = new URL(req.url);
        let page = parseInt(searchParams.get('page')) || 1;
        let limit = 100; // Increased limit for continuous scrolling

        if (page < 1) page = 1;

        const skip = (page - 1) * limit;
        const status = searchParams.get('status');
        const search = searchParams.get('search');

        const query = { user: userObjectId };
        if (status) query.status = status;
        if (search) query.title = { $regex: search, $options: 'i' };

        // Stats query now matches the main table query exactly as requested
        // When you filter by status, the cards will update to reflect that filter.
        const statsQuery = { ...query };

        // However, to show the distribution of THAT filtered set, we need to group them.
        // If we want the cards to show the total workspace status distribution, we use only userId and search.
        // But the user specifically said "numbers not changing according to filters".
        // Let's make it match the table view perfectly.

        const [tasks, totalFiltered, stats] = await Promise.all([
            Task.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
            Task.countDocuments(query),
            Task.aggregate([
                { $match: statsQuery },
                {
                    $group: {
                        _id: null,
                        total: { $sum: 1 },
                        pending: { $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] } },
                        inProgress: { $sum: { $cond: [{ $eq: ['$status', 'in-progress'] }, 1, 0] } },
                        completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } }
                    }
                }
            ])
        ]);

        const userStats = stats[0] || { total: 0, pending: 0, inProgress: 0, completed: 0 };

        return NextResponse.json({
            success: true,
            data: tasks,
            pagination: {
                total: totalFiltered,
                page,
                pages: Math.ceil(totalFiltered / limit)
            },
            stats: userStats,
            encryptedData: encryptPayload(tasks)
        });
    } catch (error) {
        return NextResponse.json({ success: false, message: 'Server error', error: error.message }, { status: 500 });
    }
}

export async function POST(req) {
    try {
        await dbConnect();
        const userId = await getAuthUser();

        if (!userId) {
            return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
        }

        let body = await req.json();

        // Decrypt if encryptedData is provided
        if (body.encryptedData) {
            body = decryptPayload(body.encryptedData);
        }

        const { title, description, status } = body;

        if (!title) {
            return NextResponse.json({ success: false, message: 'Title is required' }, { status: 400 });
        }

        const task = await Task.create({
            title,
            description,
            status,
            user: userId,
        });

        return NextResponse.json({
            success: true,
            data: task,
            encryptedData: encryptPayload(task)
        });
    } catch (error) {
        return NextResponse.json({ success: false, message: 'Server error', error: error.message }, { status: 500 });
    }
}
