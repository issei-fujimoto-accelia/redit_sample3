// 画面の枠だけの仮の画面。中身は 029〜035 で作る
import { AppHeader } from "../components/AppHeader";
import { StateMessage } from "../components/StateMessage";
import { FeedLayout, PageLayout } from "../layout";
import { paths } from "../routes";

const Todo = ({ id }: { id: string }) => <StateMessage>{id} はこれから作ります</StateMessage>;

export const Scr1 = () => (
  <FeedLayout screen="SCR-1" header={<AppHeader heading="ホーム" postHref={paths.submit} />} sidebarCurrent="home" tab="home"
    mainClass="mx-auto w-full min-w-0 max-w-feed pt-3 pb-28 lg:pb-12">
    <Todo id="SCR-1" />
  </FeedLayout>
);
export const Scr2 = ({ name }: { name: string }) => (
  <FeedLayout screen="SCR-2" header={<AppHeader heading={`c/${name}`} back={paths.home} postHref={paths.submit} />} sidebarCurrent={name} tab="home"
    mainClass="mx-auto w-full min-w-0 max-w-feed pt-4 pb-28 lg:pb-12">
    <Todo id="SCR-2" />
  </FeedLayout>
);
export const Scr3 = ({ name }: { name: string; id: string }) => (
  <PageLayout screen="SCR-3" header={<AppHeader heading={`c/${name}`} back={paths.home} />} mainClass="mx-auto w-full max-w-feed px-4 pt-4 pb-44 lg:pb-12">
    <Todo id="SCR-3" />
  </PageLayout>
);
export const Scr4 = () => (
  <PageLayout screen="SCR-4" header={<AppHeader heading="投稿の作成" close={paths.home} />} mainClass="mx-auto flex w-full max-w-feed flex-col gap-5 px-4 pt-4 pb-12">
    <Todo id="SCR-4" />
  </PageLayout>
);
export const Scr5 = () => (
  <FeedLayout screen="SCR-5" header={<AppHeader heading="コミュニティを探す" postHref={paths.submit} />} sidebarCurrent="explore" tab="explore"
    mainClass="mx-auto w-full min-w-0 max-w-feed pt-2 pb-28 lg:pb-12">
    <Todo id="SCR-5" />
  </FeedLayout>
);
export const Scr6 = () => (
  <PageLayout screen="SCR-6" header={<AppHeader heading="コミュニティの作成" close={paths.explore} />} mainClass="mx-auto flex w-full max-w-feed flex-col gap-5 px-4 pt-4 pb-12">
    <Todo id="SCR-6" />
  </PageLayout>
);
export const NotFound = () => (
  <PageLayout screen="not-found" header={<AppHeader heading="見つかりません" back={paths.home} />} mainClass="mx-auto w-full max-w-feed px-4 pt-4">
    <StateMessage actionLabel="ホームへ" actionHref={paths.home}>
      ページが見つかりません
    </StateMessage>
  </PageLayout>
);
