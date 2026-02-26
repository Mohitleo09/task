import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const UserSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
    },
    password: {
        type: String,
        required: true,
        minlength: 6,
        select: false,
    },
}, {
    timestamps: true
});

// Use a regular function and handle the password hashing before the model is created
UserSchema.pre('save', async function () {
    const user = this;
    if (!user.isModified('password')) return;

    try {
        const salt = await bcrypt.genSalt(12);
        user.password = await bcrypt.hash(user.password, salt);
    } catch (err) {
        throw new Error(err);
    }
});

UserSchema.methods.comparePassword = async function (candidatePassword, userPassword) {
    try {
        return await bcrypt.compare(candidatePassword, userPassword);
    } catch (err) {
        return false;
    }
};

const User = mongoose.models.UserProfile || mongoose.model('UserProfile', UserSchema);
export default User;
