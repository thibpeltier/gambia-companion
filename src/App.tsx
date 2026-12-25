import { Layout } from './components/Layout';
import { useRoute } from './router';
import { Explore } from './screens/Explore';
import { Home } from './screens/Home';
import { Phrases } from './screens/Phrases';
import { PlaceDetail } from './screens/PlaceDetail';
import { GuideDetail, Practical } from './screens/Practical';
import { Prices } from './screens/Prices';
import { Saved } from './screens/Saved';
import { Settings } from './screens/Settings';

export function App() {
  const route = useRoute();

  let screen;
  switch (route.name) {
    case 'home':
      screen = <Home />;
      break;
    case 'explore':
      screen = <Explore key={`${route.category ?? 'all'}/${route.tag ?? ''}`} initialCategory={route.category} initialTag={route.tag} />;
      break;
    case 'place':
      screen = <PlaceDetail key={route.id} id={route.id} />;
      break;
    case 'practical':
      screen = <Practical />;
      break;
    case 'guide':
      screen = <GuideDetail key={route.id} id={route.id} />;
      break;
    case 'prices':
      screen = <Prices />;
      break;
    case 'phrases':
      screen = <Phrases />;
      break;
    case 'saved':
      screen = <Saved />;
      break;
    case 'settings':
      screen = <Settings />;
      break;
  }

  return <Layout route={route}>{screen}</Layout>;
}
