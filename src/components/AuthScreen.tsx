import React, { useState } from 'react';
import { ShieldAlert, Smartphone, Mail, Zap, ArrowRight } from 'lucide-react';
import { SystemWindow } from './SystemUi';

interface AuthScreenProps {
  onAuthenticated: (payload: { method: 'google' | 'phone'; email?: string; phone?: string; name: string }) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onAuthenticated }) => {
  const [mode, setMode] = useState<'select' | 'phone'>('select');
  const [phone, setPhone] = useState('+91 98765 43210');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('482910');
  const [googleEmail, setGoogleEmail] = useState('hunter.jinwoo@gmail.com');
  const [error, setError] = useState('');

  const handleGoogleLogin = () => {
    if (!googleEmail.includes('@')) {
      setError('Enter a valid Gmail address.');
      return;
    }
    onAuthenticated({
      method: 'google',
      email: googleEmail.trim(),
      name: googleEmail.split('@')[0].replace(/[^a-zA-Z0-9_]/g, '_') || 'Hunter',
    });
  };

  const handlePhoneVerify = () => {
    if (otp.trim().length < 4) {
      setError('Enter the 6-digit SMS verification code.');
      return;
    }
    onAuthenticated({
      method: 'phone',
      phone: phone.trim(),
      name: `Hunter_${phone.slice(-4)}`,
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-5">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#00B4D8]/10 border border-[#00B4D8]/40 text-[#00B4D8] text-xs font-mono tracking-widest">
            <Zap className="w-3.5 h-3.5" />
            SYSTEM INITIALIZATION // v1.0
          </div>
          <h1 className="text-4xl font-black tracking-tight text-[#F4F6F8]">
            RISE <span className="text-[#FF5500]">UP</span>
          </h1>
          <p className="text-sm text-[#F4F6F8]/70">
            Anime-Inspired RPG Workout, Leveling &amp; Nutrition System
          </p>
        </div>

        <SystemWindow variant="cyan" className="space-y-5">
          <div className="flex items-start gap-3 border-b border-[#00B4D8]/20 pb-3">
            <ShieldAlert className="w-5 h-5 text-[#FFC800] shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-mono uppercase tracking-wider text-[#FFC800]">
                [SYSTEM NOTICE]
              </p>
              <p className="text-sm text-[#F4F6F8]/90">
                You have acquired the qualifications to be a <span className="text-[#00B4D8] font-semibold">Player</span>. Will you accept?
              </p>
            </div>
          </div>

          {error && (
            <div className="p-2.5 bg-[#FF5500]/15 border border-[#FF5500] text-xs text-[#FFC800] font-mono">
              {error}
            </div>
          )}

          {mode === 'select' ? (
            <div className="space-y-3">
              <label className="block text-xs font-mono text-[#00B4D8] uppercase">
                Gmail Account (Google Sign-In)
              </label>
              <input
                type="email"
                value={googleEmail}
                onChange={(e) => {
                  setGoogleEmail(e.target.value);
                  setError('');
                }}
                placeholder="hunter@gmail.com"
                className="w-full bg-[#13171C] border border-[#00B4D8]/40 px-3 py-2.5 text-sm text-[#F4F6F8] focus:outline-none focus:border-[#00B4D8]"
              />
              <button
                onClick={handleGoogleLogin}
                className="w-full flex items-center justify-center gap-2 bg-[#FF5500] hover:bg-[#ff6a1a] text-white font-bold py-3 px-4 transition cursor-pointer"
              >
                <Mail className="w-4 h-4" />
                Continue with Google
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-[#F4F6F8]/10" />
                <span className="flex-shrink mx-3 text-[11px] font-mono text-[#F4F6F8]/40">OR</span>
                <div className="flex-grow border-t border-[#F4F6F8]/10" />
              </div>

              <button
                onClick={() => {
                  setMode('phone');
                  setError('');
                }}
                className="w-full flex items-center justify-center gap-2 bg-[#13171C] hover:bg-[#1D232B] border border-[#00B4D8]/50 text-[#00B4D8] font-bold py-3 px-4 transition cursor-pointer"
              >
                <Smartphone className="w-4 h-4" />
                Sign In with Phone (SMS OTP)
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <label className="block text-xs font-mono text-[#00B4D8] uppercase">
                Phone Number (SMS OTP)
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-[#13171C] border border-[#00B4D8]/40 px-3 py-2.5 text-sm text-[#F4F6F8] focus:outline-none focus:border-[#00B4D8]"
              />
              {!otpSent ? (
                <button
                  onClick={() => setOtpSent(true)}
                  className="w-full bg-[#00B4D8] hover:bg-[#19c4e6] text-[#13171C] font-bold py-2.5 px-4 transition cursor-pointer"
                >
                  Send SMS OTP
                </button>
              ) : (
                <>
                  <label className="block text-xs font-mono text-[#FFC800] uppercase">
                    Enter 6-Digit OTP (Demo pre-filled)
                  </label>
                  <input
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    className="w-full bg-[#13171C] border border-[#FFC800]/60 px-3 py-2.5 text-sm font-mono tracking-widest text-[#F4F6F8]"
                  />
                  <button
                    onClick={handlePhoneVerify}
                    className="w-full bg-[#FF5500] hover:bg-[#ff6a1a] text-white font-bold py-3 px-4 transition cursor-pointer"
                  >
                    Verify &amp; Awaken
                  </button>
                </>
              )}
              <button
                onClick={() => setMode('select')}
                className="w-full text-xs font-mono text-[#F4F6F8]/60 hover:text-[#F4F6F8] py-1 cursor-pointer"
              >
                ← Back to login methods
              </button>
            </div>
          )}
        </SystemWindow>
      </div>
    </div>
  );
};
