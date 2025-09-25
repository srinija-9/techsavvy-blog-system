'use client'

import { useRouter } from 'next/navigation';
import React, { useEffect, useRef, useState } from 'react'

const Navbar = () => {
    const router = useRouter()
    const [open, setOpen] = useState(false);
    const menuRef = useRef(null);

    const toggleMenu = () => setOpen(!open);

    const closeMenu = () => {
        if (menuRef.current && !menuRef.current.contains(e.target)) {
            setOpen(false);
        }
    };

    useEffect(() => {
        document.addEventListener('mousedown', closeMenu);
        return () => {
            document.removeEventListener('mousedown', closeMenu);
        };
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('ts_logged_in');
        router.push('/login')
    }

    return (
        <nav className='max-w-[100vw] min-w-[100vw] h-[56px] flex justify-between items-center px-3 h-[40px] fixed top-0 z-1000 bg-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.1)]'>
            <div>

            </div>
            <div className=''>
                <button
                    onClick={toggleMenu}
                    className="w-9 h-9 cursor-pointer rounded-full bg-[#18B0E6] text-white flex items-center justify-center font-medium focus:outline-none"
                >
                    {'Techsavvy SuperAdmin'.charAt(0).toUpperCase()}
                </button>

                {/* Dropdown Menu */}
                {open && (
                    <div className="absolute right-2 mt-2 w-40 bg-white border border-gray-200 rounded-md shadow-lg z-20">
                        <button
                            onClick={handleLogout}
                            className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 cursor-pointer"
                        >
                            Logout
                        </button>
                    </div>
                )}
            </div>
        </nav>
    )
}

export default Navbar