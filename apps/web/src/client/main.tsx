// SPA の入口（ADR-2）。パスから画面を選んで描く
import { render } from "hono/jsx/dom";
import { matchRoute, type Route, startRouter, useLocation } from "./lib/router";
import { ToastHost } from "./lib/toast";
import { Home } from "./screens/Home";
import { Community } from "./screens/Community";
import { PostDetail } from "./screens/PostDetail";
import { Explore } from "./screens/Explore";
import { CreateCommunity } from "./screens/CreateCommunity";
import { NotFound } from "./screens/NotFound";
import { Submit } from "./screens/Submit";
import "./styles/app.css";

const Screen = ({ route }: { route: Route }) => {
  switch (route.screen) {
    case "SCR-1":
      return <Home />;
    case "SCR-2":
      return <Community communityId={route.communityId} />;
    case "SCR-3":
      return <PostDetail communityId={route.communityId} id={route.id} />;
    case "SCR-4":
      return <Submit />;
    case "SCR-5":
      return <Explore />;
    case "SCR-6":
      return <CreateCommunity />;
    default:
      return <NotFound />;
  }
};

/** 画面ごとに作り直すための key（同じ画面でも、対象が変われば作り直す） */
const screenKey = (route: Route) =>
  route.screen === "SCR-2" ? `SCR-2:${route.communityId}` : route.screen === "SCR-3" ? `SCR-3:${route.id}` : route.screen;

const App = () => {
  const loc = useLocation();
  const route = matchRoute(new URL(loc, location.origin).pathname);
  // hono/jsx/dom（4.13）では、画面を外す時点でまだ走っていない effect が外した後に走り、後始末が呼ばれないことがある。
  // そのため外した画面の購読が残り、前の画面の要素が残ることがあった（2026-11-27）。
  // 画面を1つの要素で包み、画面が変わったら key で丸ごと作り直す。
  // 包む要素は display: contents にして、配置（sticky のヘッダーなど）に影響させない
  // 画面の ID を body に付ける（モックと同じく body が SCR-N）。外した画面が後から描画されても上書きされないよう、ここで付ける
  document.body.dataset.ui = route.screen;
  return (
    <>
      <div key={screenKey(route)} class="contents">
        <Screen route={route} />
      </div>
      <ToastHost screen={route.screen} />
    </>
  );
};

startRouter();
const root = document.getElementById("root");
if (root) render(<App />, root);
