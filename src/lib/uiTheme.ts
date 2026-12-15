// 界面风格切换：三套论文库风格（A 通透 / B 温润 / C 克制）与明暗模式。
// 状态存 localStorage（zoompaper.ui），由 applyUi 写到 <html data-ui data-mode>；
// 生效后旧主题（data-scheme、.dark 类、<html> 内联变量）全部停用。

import { useSyncExternalStore } from "react";

export type UiStyle = "a" | "b" | "c";
export type UiMode = "light" | "dark";

export interface UiState {
  style: UiStyle;
  mode: UiMode;
}

export const UI_KEY = "zoompaper.ui";
export const UI_CHANGED_EVENT = "zoompaper:ui-changed";

const DEFAULT_UI: UiState = { style: "a", mode: "light" };
const STYLES: UiStyle[] = ["a", "b", "c"];
const MODES: UiMode[] = ["light", "dark"];

function read(): UiState {
  try {
    const parsed = JSON.parse(localStorage.getItem(UI_KEY) ?? "null") as Partial<UiState> | null;
    if (parsed && typeof parsed === "object") {
      return {
        style: STYLES.includes(parsed.style as UiStyle) ? (parsed.style as UiStyle) : DEFAULT_UI.style,
        mode: MODES.includes(parsed.mode as UiMode) ? (parsed.mode as UiMode) : DEFAULT_UI.mode,
      };
    }
  } catch {
    // 数据损坏或 localStorage 不可用时回退默认
  }
  return { ...DEFAULT_UI };
}

/** 当前界面风格与明暗（每次从 localStorage 读；无记录或记录无效时为 A / 浅色） */
export function getUi(): UiState {
  return read();
}

/** 写到 <html data-ui data-mode>，并清掉旧主题留下的 data-scheme、.dark 类与内联变量 */
export function applyUi(state: UiState): void {
  const root = document.documentElement;
  root.dataset.ui = state.style;
  root.dataset.mode = state.mode;
  delete root.dataset.scheme;
  root.classList.remove("dark");
  root.removeAttribute("style");
}

/** 更新部分字段并持久化；立即生效并通知订阅者 */
export function setUi(patch: Partial<UiState>): UiState {
  const current = read();
  const next: UiState = {
    style: STYLES.includes(patch.style as UiStyle) ? (patch.style as UiStyle) : current.style,
    mode: MODES.includes(patch.mode as UiMode) ? (patch.mode as UiMode) : current.mode,
  };
  try {
    localStorage.setItem(UI_KEY, JSON.stringify(next));
  } catch {
    // 忽略持久化失败
  }
  snapshot = next;
  applyUi(next);
  window.dispatchEvent(new Event(UI_CHANGED_EVENT));
  return next;
}

// useSyncExternalStore 需要引用稳定的快照：setUi 与其他标签页的 storage 事件更新它。
// 每次渲染与 localStorage 核对一次，值没变就沿用旧引用（不触发重渲染），变了则自愈。
let snapshot: UiState | null = null;

function getSnapshot(): UiState {
  const current = read();
  if (snapshot && snapshot.style === current.style && snapshot.mode === current.mode) return snapshot;
  return (snapshot = current);
}

function subscribe(listener: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== null && event.key !== UI_KEY) return;
    snapshot = read();
    listener();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(UI_CHANGED_EVENT, listener);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(UI_CHANGED_EVENT, listener);
  };
}

export function useUi(): UiState {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
