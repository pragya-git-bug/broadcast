import React from 'react';
import { createBrowserRouter } from 'react-router-dom';
import Broadcast from '../pages/broadcast';
import Splash from '../pages/splash';

const routes = createBrowserRouter([
  {
    path: '/',
    element: <Splash />,
  },
  {
    path: '/broadcast',
    element: <Broadcast />,
  },
]);

export default routes;
