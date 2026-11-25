// SPA の入口（ADR-2）。画面は 028 以降で作る。
import { render } from "hono/jsx/dom";
import "./styles/app.css";

const App = () => <main class="mx-auto max-w-feed px-4 py-6 text-base">掲示板</main>;

const root = document.getElementById("root");
if (root) render(<App />, root);
