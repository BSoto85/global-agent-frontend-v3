import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "@/config/firebase";
import { profileApi } from "@/api/profile";
import { useAuth } from "@/context/AuthContext";
import { useUserProfile } from "@/context/UserProfileContext";
import { toast } from "react-toastify";
import UploadWidget from "./UploadWidget";

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

function formatDate(dateString: string | null): string {
  if (!dateString) return "";
  return new Date(dateString).toISOString().split("T")[0];
}

export default function EditProfileModal({ isOpen, onClose }: EditProfileModalProps) {
  const { token } = useAuth();
  const { userProfile, setUserProfile } = useUserProfile();
  const navigate = useNavigate();

  const [profile, setProfile] = useState({
    firstName: userProfile?.firstName || "",
    lastName: userProfile?.lastName || "",
    dob: formatDate(userProfile?.dob || null),
    photo: userProfile?.photo || "",
  });
  const [uploadedImage, setUploadedImage] = useState(false);

  if (!isOpen || !userProfile) return null;

  function setImageURL(url: string) {
    setProfile((prev) => ({ ...prev, photo: url }));
    setUploadedImage(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      if (!token) return;
      const updated = await profileApi.update(userProfile.id, profile, token);
      setUserProfile(updated);
      toast.success("Profile updated!", { position: "top-center" });
      onClose();
    } catch {
      toast.error("Failed to update profile", { position: "bottom-center" });
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-navy rounded-xl p-6 max-w-md w-full border border-teal/30 relative">
        <button onClick={onClose} className="absolute top-3 right-3 text-teal-light hover:text-gold text-xl">
          X
        </button>
        <h2 className="text-gold text-xl font-marcellus mb-4">Edit Profile</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <UploadWidget setImageURL={setImageURL} />
            {uploadedImage ? (
              <p className="text-green-400 text-sm mt-1">Image added successfully!</p>
            ) : (
              <p className="text-red-400 text-sm mt-1">Select an image to upload.</p>
            )}
          </div>
          <div>
            <label className="text-teal-light text-sm block mb-1">First Name</label>
            <input
              type="text"
              value={profile.firstName}
              onChange={(e) => setProfile((p) => ({ ...p, firstName: e.target.value }))}
              className="w-full bg-white/10 text-white rounded-lg px-3 py-2 border border-teal/30 focus:border-gold focus:outline-none"
            />
          </div>
          <div>
            <label className="text-teal-light text-sm block mb-1">Last Name</label>
            <input
              type="text"
              value={profile.lastName}
              onChange={(e) => setProfile((p) => ({ ...p, lastName: e.target.value }))}
              className="w-full bg-white/10 text-white rounded-lg px-3 py-2 border border-teal/30 focus:border-gold focus:outline-none"
            />
          </div>
          <div>
            <label className="text-teal-light text-sm block mb-1">Date of Birth</label>
            <input
              type="date"
              value={profile.dob}
              onChange={(e) => setProfile((p) => ({ ...p, dob: e.target.value }))}
              className="w-full bg-white/10 text-white rounded-lg px-3 py-2 border border-teal/30 focus:border-gold focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-gold text-navy font-bold py-2 rounded-lg hover:bg-gold/80 transition-colors"
          >
            Save
          </button>
        </form>
      </div>
    </div>
  );
}
