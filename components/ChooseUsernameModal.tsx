import React, { useState, useEffect } from 'react';
import { CloseIcon, SpinnerIcon, EyeIcon, EyeSlashIcon } from './icons';

interface ChooseUsernameModalProps {
    pendingSocialData: {
        email: string;
        name: string;
    };
    isLoading: boolean;
    onCancel: () => void;
    onCompleteSignup: (username: string, password: string) => Promise<{ success: boolean; message?: string }>;
}

const ChooseUsernameModal: React.FC<ChooseUsernameModalProps> = ({ pendingSocialData, isLoading, onCancel, onCompleteSignup }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        // Suggest a username based on name or email
        const suggestedName = pendingSocialData.name.replace(/\s+/g, '') || pendingSocialData.email.split('@')[0];
        setUsername(suggestedName);
    }, [pendingSocialData]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (!username.trim()) {
            setError('Username cannot be empty.');
            return;
        }
        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }
        const result = await onCompleteSignup(username.trim(), password);
        if (result && !result.success) {
            setError(result.message || 'An unexpected error occurred.');
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 transition-opacity">
            <div className="relative bg-white rounded-lg shadow-xl w-full max-w-sm p-6">
                <button onClick={onCancel} disabled={isLoading} className="absolute top-3 right-3 text-gray-400 hover:text-gray-600">
                    <CloseIcon className="w-6 h-6" />
                </button>
                
                <div className="text-center">
                    <h3 className="text-xl font-semibold text-gray-900">Complete Your Sign-Up</h3>
                    <p className="text-sm text-gray-600 mt-2">
                        You're signing up with <span className="font-medium">{pendingSocialData.email}</span>.
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                        Choose a username and set a password to continue.
                    </p>
                </div>
                
                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                    <div>
                        <label htmlFor="username" className="sr-only">Username</label>
                        <input
                            id="username"
                            type="text"
                            value={username}
                            onChange={(e) => {
                                if (error) setError('');
                                setUsername(e.target.value);
                            }}
                            className="block w-full p-3 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-blue-500 focus:border-blue-500 placeholder:text-gray-500"
                            placeholder="Choose a username"
                            required
                        />
                    </div>
                    <div>
                        <div className="relative">
                            <input type={showPassword ? 'text' : 'password'} value={password} onChange={e => { if(error) setError(''); setPassword(e.target.value)}} className="block w-full p-3 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-blue-500 focus:border-blue-500 placeholder:text-gray-500" placeholder="Create a Password" required/>
                            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-500">
                                {showPassword ? <EyeSlashIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
                            </button>
                        </div>
                        <p className="text-xs text-left text-gray-500 mt-1 pl-1">For returning books. Min 6 chars, letters & numbers.</p>
                    </div>
                     <div>
                        <div className="relative">
                            <input type={showConfirmPassword ? 'text' : 'password'} value={confirmPassword} onChange={e => { if(error) setError(''); setConfirmPassword(e.target.value)}} className="block w-full p-3 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-blue-500 focus:border-blue-500 placeholder:text-gray-500" placeholder="Confirm Password" required/>
                            <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-500">
                                {showConfirmPassword ? <EyeSlashIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
                            </button>
                        </div>
                    </div>
                    {error && <p className="text-red-500 text-sm text-left mt-1">{error}</p>}
                    <div className="flex flex-col-reverse sm:flex-row gap-3 pt-2">
                         <button type="button" onClick={onCancel} disabled={isLoading} className="w-full text-gray-700 bg-gray-200 hover:bg-gray-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center transition-transform active:scale-95">
                            Cancel
                        </button>
                        <button type="submit" disabled={isLoading} className="w-full text-white bg-blue-600 hover:bg-blue-700 font-medium rounded-lg text-sm px-5 py-2.5 text-center transition-transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                             {isLoading ? <><SpinnerIcon /> Completing...</> : 'Complete Sign-Up'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ChooseUsernameModal;