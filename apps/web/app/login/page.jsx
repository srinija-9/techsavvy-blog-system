'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import useAuth from '../../hooks/useAuth';

const EMAIL = 'admin@techsavvy.ai';
const PASSWORD = 'Pass@123';

export default function LoginPage() {
        const [email, setEmail] = useState('');
        const [password, setPassword] = useState('');
        const router = useRouter();
        const { isAuthenticated, login } = useAuth();

        useEffect(() => {
            if (isAuthenticated) {
                router.push('/blogs');
            }
        }, [isAuthenticated, router])

        const handleLogin = (event) => {
            event.preventDefault();
            if (email === EMAIL && password === PASSWORD) {
                login();
            } else {
                alert('Invalid credentials');
            }
        }

        if (isAuthenticated)
            return null

    return (
        <div className="min-h-screen bg-gradient-to-b from-white to-[#f3f4ff] relative flex flex-col ">
            {/* Top Right Sign Up */}
            <div className='w-[100vw] flex items-center justify-between py-2 px-4'>
                <Image src='https://techsavvy.ai/images/logo.svg' alt='logo' width={150} height={40} />
            </div>

            {/* Main Container */}
            <div className='grow flex justify-center items-center'>
                <div className="absolute inset-0 z-0">
                    <div className="w-full h-[500px] top-[calc(100%-500px)] relative bg-gradient-to-r from-purple-500 to-pink-500 clip-diagonal pattern-dots opacity-[90%]"></div>
                </div>
            <form onSubmit={handleLogin} className="z-10 bg-white rounded-xl shadow-lg px-10 py-12 max-w-md w-full text-center justify-self-center self-center">
                <h1 className="text-2xl font-bold mb-6">Welcome back!</h1>
                {/* Email Input */}
                <div className="text-left mb-4">
                    <label className="text-sm font-medium">Work Email</label>
                    <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter your work email"
                        className="w-full border border-gray-300 rounded-md px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                </div>

                {/* Password Input */}
                <div className="text-left mb-6">
                    <label className="text-sm font-medium">Password</label>
                    <div className="relative">
                            <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter password"
                            className="w-full border border-gray-300 rounded-md px-3 py-2 mt-1 pr-24 focus:outline-none focus:ring-2 focus:ring-purple-500"
                        />
                        <a href="#" className="absolute top-1/2 right-3 transform -translate-y-1/2 text-xs text-purple-600 hover:underline">
                            Forgot Password?
                        </a>
                    </div>
                </div>

                {/* Login Button */}
                <button className="w-full bg-[#6C63FF] text-white py-2 rounded-md hover:bg-[#574dcf] transition cursor-pointer" type='submit'>Log In</button>
            </form>
            </div>

            {/* Help Button */}
            <div className="absolute bottom-6 right-6">
                <button className="bg-purple-200 text-purple-700 px-3 py-2 rounded-full text-sm shadow hover:bg-purple-300 transition">
                    Help
                </button>
            </div>
        </div>
    );
}



