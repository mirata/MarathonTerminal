import { Outlet } from 'react-router-dom';

import classes from './Layout.module.scss';

export const Layout = () => {
  return (
    <div className={classes.content}>
      <Outlet />
    </div>
  );
};
