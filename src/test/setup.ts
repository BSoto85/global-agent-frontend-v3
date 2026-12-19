import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// Firebase is mocked app-wide so no test ever touches the network or a real
// Firebase project. Individual tests reconfigure these mocks as needed.
vi.mock("firebase/app", () => ({
  initializeApp: vi.fn(() => ({ name: "test-app" })),
}));

vi.mock("firebase/auth", () => ({
  getAuth: vi.fn(() => ({ currentUser: null })),
  onAuthStateChanged: vi.fn(
    (_auth: unknown, callback: (user: unknown) => void) => {
      callback(null);
      return () => {};
    },
  ),
  signInWithEmailAndPassword: vi.fn(),
  createUserWithEmailAndPassword: vi.fn(),
  signInWithPopup: vi.fn(),
  GoogleAuthProvider: vi.fn(function GoogleAuthProvider() {}),
  signOut: vi.fn(),
}));

afterEach(() => {
  cleanup();
  localStorage.clear();
});