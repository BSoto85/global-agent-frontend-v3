import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { fireEvent } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { UserProfileProvider, useUserProfile } from "./UserProfileContext";
import type { Stats, User } from "@/types";

const user: User = {
  id: 1,
  uid: "u1",
  email: "a@b.com",
  firstName: "Ada",
  lastName: "Lovelace",
  dob: null,
  photo: null,
  createdAt: "",
};

const stats: Stats = {
  id: 2,
  xp: 10,
  gamesPlayed: 1,
  questionsCorrect: 2,
  questionsWrong: 0,
  userId: 1,
};

function Consumer() {
  const { userProfile, userStats, setUserProfile, setUserStats } =
    useUserProfile();
  return (
    <div>
      <span data-testid="profile">{userProfile ? userProfile.id : "none"}</span>
      <span data-testid="stats">{userStats ? userStats.xp : "none"}</span>
      <button onClick={() => setUserProfile(user)}>setProfile</button>
      <button onClick={() => setUserStats(stats)}>setStats</button>
      <button onClick={() => setUserProfile(null)}>clearProfile</button>
    </div>
  );
}

describe("UserProfileProvider", () => {
  it("starts empty and updates through the setters", async () => {
    const user_ = userEvent.setup();

    render(
      <UserProfileProvider>
        <Consumer />
      </UserProfileProvider>,
    );

    expect(screen.getByTestId("profile")).toHaveTextContent("none");
    expect(screen.getByTestId("stats")).toHaveTextContent("none");

    await user_.click(screen.getByText("setProfile"));
    await user_.click(screen.getByText("setStats"));
    expect(screen.getByTestId("profile")).toHaveTextContent("1");
    expect(screen.getByTestId("stats")).toHaveTextContent("10");

    await user_.click(screen.getByText("clearProfile"));
    expect(screen.getByTestId("profile")).toHaveTextContent("none");
    expect(screen.getByTestId("stats")).toHaveTextContent("10");
  });

  it("exposes inert defaults outside the provider", () => {
    function Outside() {
      const { userProfile, userStats, setUserProfile, setUserStats } =
        useUserProfile();
      return (
        <button
          onClick={() => {
            setUserProfile(user);
            setUserStats(stats);
          }}
          data-testid="outside"
        >{`${userProfile ? userProfile.id : "none"}-${
          userStats ? userStats.xp : "none"
        }`}</button>
      );
    }

    render(<Outside />);

    expect(screen.getByTestId("outside")).toHaveTextContent("none-none");
    fireEvent.click(screen.getByTestId("outside"));
    expect(screen.getByTestId("outside")).toHaveTextContent("none-none");
  });
});