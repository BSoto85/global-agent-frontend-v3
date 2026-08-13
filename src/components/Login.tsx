import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/config/firebase";
import { authApi } from "@/api/auth";
import { useAuth } from "@/context/AuthContext";
import SignInWithGoogle from "./SignInWithGoogle";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      const token = await cred.user.getIdToken();
      localStorage.setItem("token", token);

      toast.success("User logged in Successfully", { position: "top-center" });
      navigate(`/profile/${cred.user.uid}`);
    } catch (error: any) {
      toast.error(error.message, { position: "bottom-center" });
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="bg-navy/80 rounded-xl p-8 max-w-md w-full border border-teal/30">
        <h3 className="text-gold text-2xl font-marcellus mb-4 text-center">Login</h3>
        <p className="text-teal-light text-center mb-4">
          New user{" "}
          <Link to="/register" className="text-gold hover:underline">Register Here</Link>
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-teal-light text-sm block mb-1">Email Address</label>
            <input
              type="email"
              placeholder="Enter email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-white/10 text-white rounded-lg px-3 py-2 border border-teal/30 focus:border-gold focus:outline-none"
              required
            />
          </div>
          <div>
            <label className="text-teal-light text-sm block mb-1">Password</label>
            <input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-white/10 text-white rounded-lg px-3 py-2 border border-teal/30 focus:border-gold focus:outline-none"
              required
            />
          </div>
          <button
            type="submit"
            className="w-full bg-gold text-navy font-bold py-3 rounded-lg hover:bg-gold/80 transition-colors"
          >
            Submit
          </button>
        </form>
        <div className="mt-4">
          <SignInWithGoogle />
        </div>
      </div>
    </div>
  );
}
