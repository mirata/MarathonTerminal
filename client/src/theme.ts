import { LoadingOverlay, Modal, Notification, Select, Switch, createTheme } from '@mantine/core';

import notificationClasses from './Notifications.module.scss';

export const theme = createTheme({
  fontFamily: 'Lato, sans-serif',
  //   fontFamilyMonospace: 'Monaco, Courier, monospace',
  //   headings: { fontFamily: 'Greycliff CF, sans-serif' },
  colors: {
    // Define a custom color palette
    fmg: ['#EFF0F2', '#CBD0D7', '#A6AFBD', '#7F8FA4', '#576E8C', '#2E4C76', '#032b61', '#0B2C59', '#132D51', '#1B2F49'],
    red: ['#FFD6DC', '#FFB3C0', '#FF8FA6', '#FF6B8E', '#FF4778', '#FF2464', '#ff0052', '#DA0046', '#B4003A', '#8F002E'],
  },
  primaryColor: 'fmg',
  components: {
    Modal: Modal.extend({
      defaultProps: {
        transitionProps: { duration: 200, transition: 'pop' },
      },
    }),
    Select: Select.extend({
      defaultProps: {
        comboboxProps: { transitionProps: { duration: 200, transition: 'fade' } },
      },
    }),
    LoadingOverlay: LoadingOverlay.extend({
      defaultProps: {
        zIndex: 200,
        loaderProps: { type: 'bars' },
      },
    }),
    Switch: Switch.extend({
      defaultProps: {
        withThumbIndicator: false,
        size: 'lg',
      },
    }),
    Notification: Notification.extend({
      defaultProps: {
        classNames: notificationClasses,
      },
    }),
  },
});
