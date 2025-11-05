import React, { useState } from 'react';
import { CloseIcon, UserIcon, GoogleIcon, AppleIcon, SpinnerIcon } from './icons';
import { MOCK_SOCIAL_ACCOUNTS } from '../constants';

interface SocialLoginModalProps {
    provider: 'google' | 'apple';
    isLoading: boolean;
    onClose: () => void;
    onAccountSelect: (account: { email: string; name: string }) => void;
}

const SocialLoginModal: React.FC<SocialLoginModalProps> = ({ provider, isLoading, onClose, onAccountSelect }) => {
    const [showCustomInput, setShowCustomInput] = useState(false);
    const [customEmail, setCustomEmail] = useState('');
    const [customEmailError, setCustomEmailError] = useState('');

    const providerDetails = {
        google: { name: 'Google', icon: <GoogleIcon />, domain: '@gmail.com' },
        apple: { name: 'Apple', icon: <AppleIcon />, domain: '@icloud.com' },
    };
    
    const relevantAccounts = MOCK_SOCIAL_ACCOUNTS.filter(acc => 
        provider === 'google' ? acc.email.toLowerCase().includes('gmail') : acc.email.toLowerCase().includes('icloud')
    );
    
    const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    const handleCustomEmailSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setCustomEmailError('');
        
        if (!isValidEmail(customEmail)) {
            setCustomEmailError('Please enter a valid email address.');
            return;
        }

        const expectedDomain = providerDetails[provider].domain;
        if (!customEmail.toLowerCase().endsWith(expectedDomain)) {
            setCustomEmailError(`Please use a valid ${expectedDomain} address for ${providerDetails[provider].name} sign-in.`);
            return;
        }

        const name = customEmail.split('@')[0].replace(/[^a-zA-Z0-9]/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
        onAccountSelect({ email: customEmail, name });
    }

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 transition-opacity">
            <div className="relative bg-white rounded-lg shadow-xl w-full max-w-sm p-6 text-center">
                <button onClick={onClose} disabled={isLoading} className="absolute top-3 right-3 text-gray-400 hover:text-gray-600">
                    <CloseIcon className="w-6 h-6" />
                </button>
                
                <div className="flex flex-col items-center">
                    <div className="flex items-center gap-2">
                        {providerDetails[provider].icon}
                        <span className="text-2xl font-semibold text-gray-900">{providerDetails[provider].name}</span>
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mt-4">Choose an account</h3>
                    <p className="text-sm text-gray-600">to continue to Gemini Library Finder</p>
                </div>
                
                <div className="mt-6 space-y-3 text-left">
                    {relevantAccounts.map(account => (
                        <button key={account.email} onClick={() => onAccountSelect(account)} disabled={isLoading} className="w-full flex items-center gap-4 p-3 rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-50">
                            <UserIcon className="w-8 h-8 text-gray-600"/>
                            <div>
                                <p className="font-semibold text-gray-800">{account.name}</p>
                                <p className="text-sm text-gray-600">{account.email}</p>
                            </div>
                        </button>
                    ))}
                    
                    {!showCustomInput && (
                        <button onClick={() => setShowCustomInput(true)} disabled={isLoading} className="w-full flex items-center gap-4 p-3 rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-50">
                            <div className="w-8 h-8 flex items-center justify-center">
                                <UserIcon className="w-8 h-8 text-gray-600 border-2 border-dashed rounded-full p-1"/>
                            </div>
                            <div>
                                <p className="font-semibold text-gray-800">Use another account</p>
                            </div>
                        </button>
                    )}
                </div>

                {showCustomInput && (
                    <form onSubmit={handleCustomEmailSubmit} className="mt-4 pt-4 border-t border-gray-200">
                        <input
                            type="email"
                            value={customEmail}
                            onChange={(e) => {
                                if (customEmailError) setCustomEmailError('');
                                setCustomEmail(e.target.value)
                            }}
                            className="block w-full p-3 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-blue-500 focus:border-blue-500 placeholder:text-gray-500"
                            placeholder={`Enter your ${providerDetails[provider].domain} email`}
                            required
                        />
                         {customEmailError && <p className="text-red-500 text-xs text-left mt-1">{customEmailError}</p>}
                        <button type="submit" disabled={isLoading} className="mt-3 w-full text-white bg-blue-600 hover:bg-blue-700 font-medium rounded-lg text-sm px-5 py-2.5 text-center transition-transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                             {isLoading ? <><SpinnerIcon /> Signing in...</> : 'Sign In'}
                        </button>
                    </form>
                )}

                 <div className="mt-6 text-xs text-gray-500">
                    <p>This is a simulated account chooser for demonstration purposes.</p>
                </div>
            </div>
        </div>
    );
};

export default SocialLoginModal;