// 見つからない画面（ルートに合わない URL、存在しないコミュニティや投稿）
import { AppHeader } from "../components/AppHeader";
import { StateMessage } from "../components/StateMessage";
import { PageLayout } from "../layout";
import { paths } from "../routes";

export const NotFound = () => (
  <PageLayout screen="not-found" header={<AppHeader heading="見つかりません" back={paths.home} />} mainClass="mx-auto w-full max-w-feed px-4 pt-4">
    <StateMessage actionLabel="ホームへ" actionHref={paths.home}>
      ページが見つかりません
    </StateMessage>
  </PageLayout>
);
