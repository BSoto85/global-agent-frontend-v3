import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { User } from "@/types";
import { MemoryRouter } from "react-router-dom";
import { profileApi } from "@/api/profile";
import { useAuth } from "@/context/AuthContext";
import { useUserProfile } from "@/context/UserProfileContext";
import { toast } from "react-toastify";
import EditProfileModal from "./EditProfileModal";

vi.mock("@/context/AuthContext", () => ({ useAuth: vi.fn() }));
vi.mock("@/context/UserProfileContext", () => ({ useUserProfile: vi.fn() }));
vi.mock("@/api/profile", () => ({
  profileApi: { update: vi.fn(), getByUid: vi.fn() },
}));
vi.mock("react-toastify", () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));
vi.mock("./UploadWidget", async () => {
  const { createElement } = await import("react");
  return {
    default: ({ setImageURL }: { setImageURL: (url: string) => void }) =>
      createElement(
        "button",
        { onClick: () => setImageURL("https://cdn.example.com/new-photo.png") },
        "Add Image",
      ),
  };
});

const existingUser: User = {
  id: 4,
  uid: "user-4",
  email: "marple@village.uk",
  firstName: "Ariadne",
  lastName: "Oliver",
  dob: "1985-06-20T00:00:00.000Z",
  photo: null,
  createdAt: "2024-01-15T00:00:00.000Z",
};

function renderModal(options: {
  isOpen?: boolean;
  userProfile?: User | null;
  token?: string | null;
} = {}) {
  const {
    isOpen = true,
    userProfile = existingUser,
    token = "auth-token",
  } = options;
  const onClose = vi.fn();
  const setUserProfile = vi.fn();
  vi.mocked(useAuth).mockReturnValue({
    user: null,
    token,
    loading: false,
  });
  vi.mocked(useUserProfile).mockReturnValue({
    userProfile,
    userStats: null,
    setUserProfile,
    setUserStats: vi.fn(),
  });

  const rendered = render(
    <MemoryRouter>
      <EditProfileModal isOpen={isOpen} onClose={onClose} />
    </MemoryRouter>,
  );
  const textboxes = screen.queryAllByRole("textbox");
  const dob = rendered.container.querySelector<HTMLInputElement>(
    'input[type="date"]',
  )!;
  return {
    onClose,
    setUserProfile,
    firstName: textboxes[0]!,
    lastName: textboxes[1]!,
    dob,
  };
}

describe("EditProfileModal", () => {
  beforeEach(() => {
    vi.mocked(useAuth).mockReset();
    vi.mocked(useUserProfile).mockReset();
    vi.mocked(profileApi.update).mockReset();
    vi.mocked(toast.success).mockReset();
    vi.mocked(toast.error).mockReset();
  });

  it("renders nothing when closed", () => {
    const { onClose } = renderModal({ isOpen: false });
    expect(screen.queryByText(/edit profile/i)).not.toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("renders nothing when there is no user profile", () => {
    renderModal({ userProfile: null });
    expect(screen.queryByText(/edit profile/i)).not.toBeInTheDocument();
  });

  it("prefills the form from the user profile and closes via the X button", () => {
    const { onClose, firstName, lastName, dob } = renderModal();

    expect(firstName).toHaveValue("Ariadne");
    expect(lastName).toHaveValue("Oliver");
    expect(dob).toHaveValue("1985-06-20");
    expect(screen.getByText(/select an image to upload/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "X" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("edits each field", () => {
    const { firstName, lastName, dob } = renderModal();
    fireEvent.change(firstName, { target: { value: "Jane" } });
    fireEvent.change(lastName, { target: { value: "Marlowe" } });
    fireEvent.change(dob, { target: { value: "1999-12-31" } });

    expect(firstName).toHaveValue("Jane");
    expect(lastName).toHaveValue("Marlowe");
    expect(dob).toHaveValue("1999-12-31");
  });

  it("shows a confirmation message after an image is uploaded", () => {
    renderModal();
    fireEvent.click(screen.getByRole("button", { name: /add image/i }));
    expect(screen.getByText(/image added successfully/i)).toBeInTheDocument();
  });

  it("does not call the API when there is no token", async () => {
    const { onClose } = renderModal({ token: null });
    fireEvent.click(screen.getByRole("button", { name: /save/i }));

    await waitFor(() => expect(profileApi.update).not.toHaveBeenCalled());
    expect(onClose).not.toHaveBeenCalled();
    expect(toast.success).not.toHaveBeenCalled();
    expect(toast.error).not.toHaveBeenCalled();
  });

  it("updates the profile, toasts and closes on success", async () => {
    const updated: User = { ...existingUser, firstName: "Jane" };
    vi.mocked(profileApi.update).mockResolvedValue(updated);
    const { onClose, setUserProfile, firstName } = renderModal();

    fireEvent.change(firstName, { target: { value: "Jane" } });
    fireEvent.click(screen.getByRole("button", { name: /save/i }));

    await waitFor(() =>
      expect(toast.success).toHaveBeenCalledWith("Profile updated!", {
        position: "top-center",
      }),
    );
    expect(profileApi.update).toHaveBeenCalledWith(
      4,
      {
        firstName: "Jane",
        lastName: "Oliver",
        dob: "1985-06-20",
        photo: "",
      },
      "auth-token",
    );
    expect(setUserProfile).toHaveBeenCalledWith(updated);
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(toast.error).not.toHaveBeenCalled();
  });

  it("toasts an error when the update fails", async () => {
    vi.mocked(profileApi.update).mockRejectedValue(new Error("nope"));
    const { onClose } = renderModal();

    fireEvent.click(screen.getByRole("button", { name: /save/i }));

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith("Failed to update profile", {
        position: "bottom-center",
      }),
    );
    expect(onClose).not.toHaveBeenCalled();
  });
});
