import { createBrowserRouter } from 'react-router-dom';

import { Layout } from '../Layout';
import { TerminalPage } from '~/pages/terminal/TerminalPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    // errorElement: <ErrorPage />,
    children: [
      {
        // path: '/:level/:terminal/:mode/:screen',
        path: '/',
        element: <TerminalPage />,
      }
    ],
  },
]);
