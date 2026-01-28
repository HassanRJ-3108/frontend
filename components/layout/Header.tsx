'use client';

import { useRouter } from 'next/navigation';
import { authClient } from '@/lib/auth-client';

interface HeaderProps {
    user: {
        id: string;
        email: string;
        name?: string;
    };
}

export default function Header({ user }: HeaderProps) {
    const router = useRouter();

    const handleSignOut = async () => {
        await authClient.signOut();
        router.push('/signin');
    };

    return (
        <header className="bg-white shadow-sm border-b border-gray-200">
            <div className="container mx-auto px-4 py-4 max-w-4xl">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-blue-600">TODO App</h1>
                        <p className="text-sm text-gray-600">Phase 2 - Hackathon</p>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="text-right">
                            <p className="text-sm font-medium text-gray-900">{user.name || user.email}</p>
                            <p className="text-xs text-gray-500">{user.email}</p>
                        </div>

                        <button
                            onClick={handleSignOut}
                            className="px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                            Sign Out
                        </button>
                    </div>
                </div>
            </div>
        </header>
    );
}
