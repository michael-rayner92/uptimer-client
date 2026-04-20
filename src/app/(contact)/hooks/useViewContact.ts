import { useContext } from 'react';
import { useMutation } from '@apollo/client';
import {
  INotification,
  IUseViewContact,
} from '@/interfaces/notification.interface';
import { MonitorContext } from '@/context/MonitorContext';
import { DELETE_NOTIFICATION_GROUP } from '@/queries/contactGroup';
import { CHECK_CURRENT_USER } from '@/queries/auth';
import { filter } from 'lodash';
import { showErrorToast, showSuccessToast } from '@/utils/utils';

export const useViewContact = (): IUseViewContact => {
  const {
    state: { notifications },
    dispatch,
  } = useContext(MonitorContext);

  const [deleteNotificationGroup] = useMutation(DELETE_NOTIFICATION_GROUP, {
    update(cache, { data: { deleteNotificationGroup } }) {
      const { checkCurrentUser } = cache.readQuery({
        query: CHECK_CURRENT_USER,
      }) as any;

      const notifications = filter(
        checkCurrentUser.notifications,
        (notification: INotification) =>
          notification.id !== deleteNotificationGroup.id,
      );

      dispatch({
        type: 'dataUpdate',
        payload: { user: checkCurrentUser.user, notifications },
      });

      cache.writeQuery({
        query: CHECK_CURRENT_USER,
        data: {
          checkCurrentUser: {
            __typename: 'CurrentUserResponse',
            user: checkCurrentUser.user,
            notifications,
          },
        },
      });
    },
  });

  const deleteGroup = async (notificationId: number) => {
    try {
      const response = window.confirm(
        'Are you sure you want to delete this notification group?',
      );
      if (!response) return;

      await deleteNotificationGroup({ variables: { notificationId } });
      showSuccessToast('Notification group deleted successfully.');
    } catch (error) {
      showErrorToast('Error deleting notification group.');
    }
  };

  return { notifications, deleteGroup };
};
