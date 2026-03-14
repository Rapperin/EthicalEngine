import React, { useState } from 'react';
import { useAuth } from '../features/auth/AuthContext';
import { useNavigate } from 'react-router-dom';
import { BrainCircuit, Loader2 } from 'lucide-react';
import { api } from '../lib/api-client';

export const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState(''); // Only used for registration
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const payload = isLogin ? { email, password } : { name, email, password };
      const data = isLogin ? await api.login(payload) : await api.register(payload);
      
      login(data.token);
      navigate('/'); // Redirect to the engine on success

    } catch (err: any) {
      setError(isLogin ? 'Invalid credentials.' : 'Registration failed. Email might exist.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-engine-darkest flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-mono">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <div className="bg-engine-accent/20 p-4 rounded-xl border border-engine-accent/30 shadow-[0_0_30px_rgba(var(--engine-accent-rgb),0.3)]">
            <BrainCircuit className="w-12 h-12 text-engine-accent" />
          </div>
        </div>
        <h2 className="mt-6 text-center text-3xl font-bold tracking-tight text-white drop-shadow-md">
          Ethical Engine <span className="text-engine-accent">v2.0</span>
        </h2>
        <p className="mt-2 text-center text-sm text-gray-400">
          Global Decision Analysis Framework
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-engine-dark py-8 px-4 shadow-2xl sm:rounded-2xl sm:px-10 border border-engine-lighter relative overflow-hidden">
          
          {/* Top Edge Glow */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-engine-accent to-transparent"></div>

          <form className="space-y-6" onSubmit={handleSubmit}>
            {error && (
              <div className="bg-red-900/30 border border-red-500/50 rounded-lg p-3 text-red-500 text-sm font-semibold text-center">
                {error}
              </div>
            )}

            {!isLogin && (
              <div>
                <label className="block text-sm font-medium text-gray-300">Name / Alias</label>
                <div className="mt-1">
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="block w-full appearance-none rounded-lg border border-engine-base bg-engine-darkest px-3 py-2 text-white placeholder-gray-500 focus:border-engine-accent focus:outline-none focus:ring-1 focus:ring-engine-accent sm:text-sm transition-all"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-300">Email Address</label>
              <div className="mt-1">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full appearance-none rounded-lg border border-engine-base bg-engine-darkest px-3 py-2 text-white placeholder-gray-500 focus:border-engine-accent focus:outline-none focus:ring-1 focus:ring-engine-accent sm:text-sm transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300">Security Key (Password)</label>
              <div className="mt-1">
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full appearance-none rounded-lg border border-engine-base bg-engine-darkest px-3 py-2 text-white placeholder-gray-500 focus:border-engine-accent focus:outline-none focus:ring-1 focus:ring-engine-accent sm:text-sm transition-all"
                />
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={isLoading}
                className="flex w-full justify-center rounded-lg bg-engine-accent/10 border border-engine-accent px-4 py-2.5 text-sm font-bold text-engine-accent shadow-sm hover:bg-engine-accent/20 focus:outline-none transition-all cursor-pointer disabled:opacity-50 group tracking-widest uppercase"
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  isLogin ? 'Initialize Session' : 'Register Identity'
                )}
              </button>
            </div>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-engine-base" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="bg-engine-dark px-2 text-gray-500">Or</span>
              </div>
            </div>

            <div className="mt-6 text-center">
              <button
                onClick={() => setIsLogin(!isLogin)}
                className="text-engine-light hover:text-white text-sm font-medium transition-colors"
                type="button"
              >
                {isLogin ? 'Create a new Neural Profile' : 'Access existing Profile'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
