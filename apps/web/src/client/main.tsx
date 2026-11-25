// SPA の入口（ADR-2）。画面は 028 以降で作る。
import { render } from "hono/jsx/dom";

const App = () => <main>掲示板</main>;

const root = document.getElementById("root");
if (root) render(<App />, root);
