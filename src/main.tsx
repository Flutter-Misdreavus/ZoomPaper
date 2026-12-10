// 必须最先执行：开发模式下在普通浏览器里装上示例数据层（见 mockTauri.ts）
import "./lib/mockTauri";
import { applyTheme, getTheme, applyCustomTheme, getCustomTheme, THEME_CHANGED_EVENT, THEME_KEY } from "./lib/theme";
import { applyUi, getUi } from "./lib/uiTheme";
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { CompanionWindow } from "./components/CompanionWindow";
import "./styles.css";
import "katex/dist/katex.min.css";

applyTheme(getTheme());
applyCustomTheme(getCustomTheme(), getTheme().scheme);
applyUi(getUi());
window.addEventListener(THEME_CHANGED_EVENT, () => {applyTheme(getTheme());applyCustomTheme(getCustomTheme(),getTheme().scheme);applyUi(getUi());});
window.addEventListener("storage", event => { if (event.key === THEME_KEY || event.key === "zoompaper.customTheme" || event.key === null) {applyTheme(getTheme());applyCustomTheme(getCustomTheme(),getTheme().scheme);applyUi(getUi());} });

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    {new URLSearchParams(window.location.search).has("companion") ? <CompanionWindow /> : <App />}
  </React.StrictMode>,
);
