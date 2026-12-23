import { EmptyState } from '../components/Controls.jsx';
import { AppHeader, Screen } from '../components/Layout.jsx';

export default function NotFound() {
  return (
    <Screen nav header={<AppHeader title="Ops!" />}>
      <EmptyState icon="alert" title="Ops, essa página não existe" text="O link pode estar incorreto." actionLabel="Voltar ao início" actionTo="/" />
    </Screen>
  );
}
