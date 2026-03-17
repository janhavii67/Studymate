import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-sky-100 via-indigo-50 to-purple-100 px-4 py-10">
      <div className="relative max-w-md w-full bg-white/90 backdrop-blur-md shadow-2xl ring-1 ring-purple-100 rounded-3xl p-10">
        <h1 className="text-2xl font-semibold text-slate-900">Forgot your password?</h1>
        <p className="mt-2 text-sm text-slate-600">Enter your email and we'll send you instructions to reset it.</p>

        {submitted ? (
          <div className="mt-6 rounded-2xl bg-green-50 border border-green-100 p-4 text-sm text-green-800">
            If an account exists with that email, you will receive a reset link shortly.
          </div>
        ) : (
          <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
            <div>
              <label className="block text-sm font-medium text-slate-700">Email address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                placeholder="name@example.com"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-2xl bg-indigo-600 text-white font-medium py-3 hover:bg-indigo-700 transition"
            >
              Send reset instructions
            </button>
          </form>
        )}

        <div className="mt-6 text-center text-sm text-slate-600">
          <Link to="/login" className="text-indigo-600 hover:text-indigo-700 font-medium">
            Back to login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
