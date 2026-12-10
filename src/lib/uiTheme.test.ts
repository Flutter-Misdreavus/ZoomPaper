import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { applyUi, getUi, setUi, useUi, UI_CHANGED_EVENT, UI_KEY, type UiState } from "./uiTheme";

afterEach(() => {
  cleanup();
  localStorage.clear();
  const root = document.documentElement;
  delete root.dataset.ui;
  delete root.dataset.mode;
  delete root.dataset.scheme;
  root.classList.remove("dark");
  root.removeAttribute("style");
});

it("defaults to A and light when nothing is stored", () => {
  expect(getUi()).toEqual({ style: "a", mode: "light" });
});

it("reads a stored state and falls back to defaults for invalid records", () => {
  localStorage.setItem(UI_KEY, JSON.stringify({ style: "b", mode: "dark" }));
  expect(getUi()).toEqual({ style: "b", mode: "dark" });
  localStorage.setItem(UI_KEY, JSON.stringify({ style: "b" }));
  expect(getUi()).toEqual({ style: "b", mode: "light" });
  localStorage.setItem(UI_KEY, JSON.stringify({ style: "z", mode: "sepia" }));
  expect(getUi()).toEqual({ style: "a", mode: "light" });
  localStorage.setItem(UI_KEY, "{oops");
  expect(getUi()).toEqual({ style: "a", mode: "light" });
});

it("applyUi writes data-ui / data-mode and removes the legacy theme", () => {
  const root = document.documentElement;
  root.dataset.scheme = "dark";
  root.classList.add("dark");
  root.style.setProperty("--primary", "#123456");
  applyUi({ style: "b", mode: "dark" });
  expect(root.dataset.ui).toBe("b");
  expect(root.dataset.mode).toBe("dark");
  expect(root.dataset.scheme).toBeUndefined();
  expect(root.classList.contains("dark")).toBe(false);
  expect(root.getAttribute("style")).toBeNull();
});

it("setUi patches, persists, applies and announces the change", () => {
  const onChanged = vi.fn();
  window.addEventListener(UI_CHANGED_EVENT, onChanged);
  expect(setUi({ mode: "dark" })).toEqual({ style: "a", mode: "dark" });
  expect(JSON.parse(localStorage.getItem(UI_KEY)!)).toEqual({ style: "a", mode: "dark" });
  expect(document.documentElement.dataset.mode).toBe("dark");
  expect(onChanged).toHaveBeenCalledTimes(1);
  expect(setUi({ style: "c" })).toEqual({ style: "c", mode: "dark" });
  expect(document.documentElement.dataset.ui).toBe("c");
  window.removeEventListener(UI_CHANGED_EVENT, onChanged);
});

it("setUi ignores invalid patch values", () => {
  setUi({ style: "b", mode: "dark" });
  expect(setUi({ style: "x", mode: "sepia" } as unknown as Partial<UiState>)).toEqual({ style: "b", mode: "dark" });
});

it("useUi re-renders on setUi", () => {
  const { result } = renderHook(() => useUi());
  expect(result.current).toEqual({ style: "a", mode: "light" });
  act(() => setUi({ style: "b" }));
  expect(result.current).toEqual({ style: "b", mode: "light" });
});

it("useUi follows storage events from other tabs", () => {
  const { result } = renderHook(() => useUi());
  const before = result.current;
  act(() => {
    window.dispatchEvent(new StorageEvent("storage", { key: "zoompaper.theme" }));
  });
  expect(result.current).toBe(before);
  localStorage.setItem(UI_KEY, JSON.stringify({ style: "c", mode: "dark" }));
  act(() => {
    window.dispatchEvent(new StorageEvent("storage", { key: UI_KEY }));
  });
  expect(result.current).toEqual({ style: "c", mode: "dark" });
});
