// SPA の入口（ADR-2）。パスから画面を選んで描く
import { render } from "hono/jsx/dom";
import { matchRoute, type Route, startRouter, useLocation } from "./lib/router";
import { ToastHost } from "./lib/toast";
import { Home } from "./screens/Home";
import { Community } from "./screens/Community";
import { PostDetail } from "./screens/PostDetail";
import { NotFound, Scr4, Scr5, Scr6 } from "./screens/placeholders";
import "./styles/app.css";

const Screen = ({ route }: { route: Route }) => {
  switch (route.screen) {
    case "SCR-1":
      return <Home />;
    case "SCR-2":
      return <Community key={route.communityId} communityId={route.communityId} />;
    case "SCR-3":
      return <PostDetail key={route.id} communityId={route.communityId} id={route.id} />;
    case "SCR-4":
      return <Scr4 />;
    case "SCR-5":
      return <Scr5 />;
    case "SCR-6":
      return <Scr6 />;
    default:
      return <NotFound />;
  }
};

const App = () => {
  const loc = useLocation();
  const route = matchRoute(new URL(loc, location.origin).pathname);
  return (
    <>
      <Screen route={route} />
      <ToastHost screen={route.screen} />
    </>
  );
};

startRouter();
const root = document.getElementById("root");
if (root) render(<App />, root);
