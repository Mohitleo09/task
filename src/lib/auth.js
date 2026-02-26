import CryptoJS from 'crypto-js';
import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY;

if (!ENCRYPTION_KEY) {
    throw new Error('ENCRYPTION_KEY is not defined in environment variables');
}

// AES Encryption Utility
export const encryptPayload = (data) => {
    if (!data) return null; 
    const ciphertext = CryptoJS.AES.encrypt(JSON.stringify(data), ENCRYPTION_KEY).toString();
    return ciphertext;
};

// AES Decryption Utility
export const decryptPayload = (ciphertext) => {
    if (!ciphertext) return null;
    const bytes = CryptoJS.AES.decrypt(ciphertext, ENCRYPTION_KEY);
    const decryptedData = JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
    return decryptedData;
};

// JWT Generation
export const signToken = (id) => {
    return jwt.sign({ id: id.toString() }, process.env.JWT_SECRET, {
        expiresIn: '7d',
    });
};

// Cookie handling
export const setAuthCookie = async (token) => {
    const cookieStore = await cookies();
    cookieStore.set('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        path: '/',
    });
};

export const clearAuthCookie = async () => {
    const cookieStore = await cookies();
    cookieStore.set('token', '', {
        httpOnly: true,
        expires: new Date(0),
    });
};

// Auth helper
export const getAuthUser = async () => {
    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;

    if (!token) return null;

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        return decoded.id;
    } catch (err) {
        return null;
    }
};
