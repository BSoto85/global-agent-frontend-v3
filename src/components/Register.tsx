import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/config/firebase";
import { authApi } from "@/api/auth";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    email: "",
    password: "",
    firstName: "",
    lastName: "",
    dob: "",
  });

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm((prev) => ({ ...prev, [e.target.id]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const { email, password } = form;
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      const token = await cred.user.getIdToken();
      localStorage.setItem("token", token);

      await authApi.register({
        uid: cred.user.uid,
        email,
        firstName: form.firstName,
        lastName: form.lastName,
        dob: form.dob,
        photo: null,
      });

      await signInWithEmailAndPassword(auth, email, password);
      toast.success("User Registered Successfully!!", { position: "top-center" });
      navigate("/");
    } catch (error: any) {
      toast.error(error.message, { position: "bottom-center" });
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="bg-navy/80 rounded-xl p-8 max-w-md w-full border border-teal/30">
        <h3 className="text-gold text-2xl font-marcellus mb-4 text-center">Sign Up</h3>
        <p className="text-teal-light text-center mb-4">
          Already registered{" "}
          <Link to="/login" className="text-gold hover:underline">Login</Link>
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-teal-light text-sm block mb-1">First Name</label>
            <input type="text" id="firstName" placeholder="First name" value={form.firstName} onChange={handleChange} className="w-full bg-white/10 text-white rounded-lg px-3 py-2 border border-teal/30 focus:border-gold focus:outline-none" required />
          </div>
          <div>
            <label className="text-teal-light text-sm block mb-1">Last Name</label>
            <input type="text" id="lastName" placeholder="Last name" value={form.lastName} onChange={handleChange} className="w-full bg-white/10 text-white rounded-lg px-3 py-2 border border-teal/30 focus:border-gold focus:outline-none" required />
          </div>
          <div>
            <label className="text-teal-light text-sm block mb-1">Email Address</label>
            <input type="email" id="email" placeholder="Enter email" value={form.email} onChange={handleChange} className="w-full bg-white/10 text-white rounded-lg px-3 py-2 border border-teal/30 focus:border-gold focus:outline-none" required />
          </div>
          <div>
            <label className="text-teal-light text-sm block mb-1">Password</label>
            <input type="password" id="password" placeholder="Enter password" value={form.password} onChange={handleChange} className="w-full bg-white/10 text-white rounded-lg px-3 py-2 border border-teal/30 focus:border-gold focus:outline-none" required />
          </div>
          <div>
            <label className="text-teal-light text-sm block mb-1">Birthday</label>
            <input type="date" id="dob" value={form.dob} onChange={handleChange} className="w-full bg-white/10 text-white rounded-lg px-3 py-2 border border-teal/30 focus:border-gold focus:outline-none" required />
          </div>
          <button type="submit" className="w-full bg-gold text-navy font-bold py-2 rounded-lg hover:bg-gold/80 transition-colors">
            Sign Up
          </button>
        </form>
      </div>
    </div>
  );
}
