'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const EMAIL = 'admin@techsavvy.ai';
const PASSWORD = 'Pass@123';

export default function HomePage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [authed, setAuthed] = useState(false);
    const router = useRouter();

    useEffect(() => {
        const flag = localStorage.getItem('ts_logged_in');
        setAuthed(flag === 'true');
    }, []);

    function handleLogin(event) {
        event.preventDefault();
        if (email === EMAIL && password === PASSWORD) {
            localStorage.setItem('ts_logged_in', 'true');
            setAuthed(true);
        } else {
            alert('Invalid credentials');
        }
    }

    function handleLogout() {
        localStorage.removeItem('ts_logged_in');
        setAuthed(false);
    }

    useEffect(() => {
        router.push('/blogs');
    }, [authed, router]);

    if (authed) {
        return (
            <main className="min-h-screen grid place-items-center p-6">
                <div className="max-w-xl w-full text-center space-y-4">
                    <h1 className="text-3xl font-semibold">Welcome to TechSavvy Blog</h1>
                    <p className="text-gray-600">You are logged in as {EMAIL}.</p>
                    <button onClick={handleLogout} className="px-4 py-2 rounded-md bg-gray-900 text-white">Logout</button>
                </div>
            </main>
        );
    }

    return (
        <main className="min-h-screen grid place-items-center p-6">
            <div className="text-center space-y-4">
                <h1 className="text-3xl font-semibold">TechSavvy Blog</h1>
                <p className="text-gray-600">Welcome. Please sign in to continue.</p>
                <Link href="/login" className="inline-block rounded-md bg-[#18B0E6] text-white px-4 py-2">Go to Login</Link>
            </div>
        </main>
    );
}


