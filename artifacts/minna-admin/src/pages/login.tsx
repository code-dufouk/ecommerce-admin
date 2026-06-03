import React, { useState } from "react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/shared";

export default function Login() {
  const [email, setEmail] = useState("admin@minna.com");
  const [password, setPassword] = useState("password");
  const [error, setError] = useState("");
  const { login } = useAuth();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const success = login(email, password);
    if (!success) {
      setError("Invalid credentials. Try admin@minna.com / password");
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f5f5] flex items-center justify-center p-4">
      <div className="w-full max-w-[400px] bg-white p-10 rounded-sm shadow-[0_2px_10px_rgba(0,0,0,0.05)] border border-[#e5e5e5]">
        <div className="text-center mb-8">
          <div className="text-[32px] font-bold tracking-tight mb-2">MINNA</div>
          <h1 className="text-[20px] text-[#696969]">Admin Sign In</h1>
        </div>
        
        {error && (
          <div className="bg-[#d7373c]/10 text-[#d7373c] p-3 rounded-sm text-[14px] mb-6 border border-[#d7373c]/20">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <div>
            <label className="block text-[13px] font-medium uppercase tracking-[0.04em] mb-2 text-black">
              Email
            </label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-[40px] px-3 border border-[#e5e5e5] rounded-sm text-[16px] focus:outline-none focus:border-black transition-colors"
              required
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium uppercase tracking-[0.04em] mb-2 text-black">
              Password
            </label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-[40px] px-3 border border-[#e5e5e5] rounded-sm text-[16px] focus:outline-none focus:border-black transition-colors"
              required
            />
          </div>
          <Button type="submit" className="w-full mt-2">Sign In</Button>
        </form>
      </div>
    </div>
  );
}
