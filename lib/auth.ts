'use server';

import { cookies } from 'next/headers';
import { promises as fs } from 'fs';
import path from 'path';

const USERS_FILE = path.join(process.cwd(), 'users.json');

export interface User {
    id: number;
    name: string;
    email: string;
    password: string;
    role: 'user' | 'admin';
    createdAt: string;
}

async function getUsers(): Promise<User[]> {
    try {
        const data = await fs.readFile(USERS_FILE, 'utf-8');
        return JSON.parse(data);
    } catch {
        // Seed with a default admin
        const defaultUsers: User[] = [
            {
                id: 1,
                name: 'Admin',
                email: 'admin@civicfix.com',
                password: 'admin123',
                role: 'admin',
                createdAt: new Date().toISOString(),
            },
        ];
        await fs.writeFile(USERS_FILE, JSON.stringify(defaultUsers, null, 2));
        return defaultUsers;
    }
}

async function saveUsers(users: User[]) {
    await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2));
}

export async function signup(formData: FormData) {
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const role = (formData.get('role') as string) || 'user';

    if (!name || !email || !password) {
        return { success: false, error: 'All fields are required.' };
    }

    const users = await getUsers();
    if (users.find((u) => u.email === email)) {
        return { success: false, error: 'Email already registered.' };
    }

    const newUser: User = {
        id: Date.now(),
        name,
        email,
        password,
        role: role as 'user' | 'admin',
        createdAt: new Date().toISOString(),
    };

    users.push(newUser);
    await saveUsers(users);

    // Set auth cookie
    const cookieStore = await cookies();
    cookieStore.set('civicfix_user', JSON.stringify({ id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role }), {
        httpOnly: true,
        path: '/',
        maxAge: 60 * 60 * 24 * 7, // 1 week
    });

    return { success: true, user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role } };
}

export async function login(formData: FormData) {
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    if (!email || !password) {
        return { success: false, error: 'Email and password are required.' };
    }

    const users = await getUsers();
    const user = users.find((u) => u.email === email && u.password === password);

    if (!user) {
        return { success: false, error: 'Invalid email or password.' };
    }

    const cookieStore = await cookies();
    cookieStore.set('civicfix_user', JSON.stringify({ id: user.id, name: user.name, email: user.email, role: user.role }), {
        httpOnly: true,
        path: '/',
        maxAge: 60 * 60 * 24 * 7,
    });

    return { success: true, user: { id: user.id, name: user.name, email: user.email, role: user.role } };
}

export async function logout() {
    const cookieStore = await cookies();
    cookieStore.delete('civicfix_user');
    return { success: true };
}

export async function getCurrentUser() {
    const cookieStore = await cookies();
    const userCookie = cookieStore.get('civicfix_user');
    if (!userCookie) return null;
    try {
        return JSON.parse(userCookie.value) as { id: number; name: string; email: string; role: string };
    } catch {
        return null;
    }
}
