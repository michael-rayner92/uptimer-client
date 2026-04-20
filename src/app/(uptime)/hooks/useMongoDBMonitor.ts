'use client';

import { useContext, useEffect, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery } from '@apollo/client';
import { MonitorContext } from '@/context/MonitorContext';
import {
  IMonitorDocument,
  IMonitorErrorMessage,
  IUseUptime,
  monitorErrorMessage,
} from '@/interfaces/monitor.interface';
import {
  CREATE_MONITOR,
  GET_SINGLE_MONITOR,
  GET_USER_MONITORS,
  UPDATE_MONITOR,
} from '@/queries/status';
import { showErrorToast, showSuccessToast } from '@/utils/utils';
import { mongoSchemaValidation } from '../components/validations/mongo';

export const useMongoDBCreate = (): IUseUptime => {
  const router = useRouter();

  const [createMonitor] = useMutation(CREATE_MONITOR, {
    update(cache, { data: { createMonitor } }) {
      const { getUserMonitors } = cache.readQuery({
        query: GET_USER_MONITORS,
        variables: { userId: `${user?.id}` },
      }) as any;

      const newMonitor = createMonitor.monitors[0];
      const monitors = [newMonitor, ...getUserMonitors.monitors];

      cache.writeQuery({
        query: GET_USER_MONITORS,
        variables: { userId: `${user?.id}` },
        data: {
          getUserMonitors: {
            __typename: 'MonitorResponse',
            monitors,
          },
        },
      });
    },
  });

  const {
    state: { user, notifications },
  } = useContext(MonitorContext);

  const [validationErrors, setValidationErrors] =
    useState<IMonitorErrorMessage>(monitorErrorMessage);

  const [isPending, startTransition] = useTransition();

  const [monitorInfo, setMonitorInfo] = useState<IMonitorDocument>({
    name: '',
    userId: user?.id!,
    notificationId: 0,
    active: true,
    status: 0,
    frequency: 30,
    url: '',
    type: 'mongodb',
    alertThreshold: 0,
    connection: '',
  });

  const updateMonitorValues = (): IMonitorDocument => {
    return {
      ...monitorInfo,
      userId: user?.id!,
      connection:
        monitorInfo.connection === 'none' || monitorInfo.connection === ''
          ? 'established'
          : monitorInfo.connection,
    };
  };

  const onHandleSubmit = () => {
    startTransition(async () => {
      try {
        const resultSchema = mongoSchemaValidation(monitorInfo);
        setValidationErrors(resultSchema);

        if (!Object.values(resultSchema).length) {
          const updatedMonitor = updateMonitorValues();
          const result = await createMonitor({
            variables: { monitor: updatedMonitor },
          });

          if (result) {
            router.push('/status');
            showSuccessToast('MongoDB Monitor created successfully.');
          }
        }
      } catch (error) {
        showErrorToast('Error creating MongoDB Monitor.');
      }
    });
  };

  return {
    loading: isPending,
    monitorInfo,
    notifications,
    validationErrors,
    setMonitorInfo,
    onHandleSubmit,
  };
};

export const useMongoDBEdit = (monitorId: string): IUseUptime => {
  const router = useRouter();

  const { data: monitorData } = useQuery(GET_SINGLE_MONITOR, {
    fetchPolicy: 'no-cache',
    variables: { monitorId },
  });

  const [updateMonitor] = useMutation(UPDATE_MONITOR);

  const {
    state: { user, notifications },
  } = useContext(MonitorContext);

  const [validationErrors, setValidationErrors] =
    useState<IMonitorErrorMessage>(monitorErrorMessage);

  const [isPending, startTransition] = useTransition();

  const [monitorInfo, setMonitorInfo] = useState<IMonitorDocument>({
    name: '',
    userId: user?.id!,
    notificationId: 0,
    active: true,
    status: 0,
    frequency: 30,
    url: '',
    type: 'mongodb',
    alertThreshold: 0,
    connection: '',
  });

  const updateMonitorValues = (): IMonitorDocument => {
    return {
      ...monitorInfo,
      userId: user?.id!,
      connection:
        monitorInfo.connection === 'none' || monitorInfo.connection === ''
          ? 'established'
          : monitorInfo.connection,
    };
  };

  const onHandleSubmit = () => {
    startTransition(async () => {
      try {
        const resultSchema = mongoSchemaValidation(monitorInfo);
        setValidationErrors(resultSchema);

        if (!Object.values(resultSchema).length) {
          const updatedMonitor = updateMonitorValues();
          const result = await updateMonitor({
            variables: {
              monitor: updatedMonitor,
              monitorId: updatedMonitor.id,
              userId: updatedMonitor.userId,
            },
          });

          if (result) {
            router.push('/status');
            showSuccessToast('MongoDB Monitor updated successfully.');
          }
        }
      } catch (error) {
        showErrorToast('Error updating MongoDB Monitor.');
      }
    });
  };

  useEffect(() => {
    if (monitorData) {
      const { monitors } = monitorData.getSingleMonitor;
      setMonitorInfo({
        id: monitors[0]?.id,
        name: monitors[0]?.name,
        userId: user?.id!,
        notificationId: parseInt(`${monitors[0]?.notifications?.id}`) ?? 0,
        status: monitors[0]?.status,
        frequency: monitors[0]?.frequency,
        url: monitors[0]?.url,
        type: 'mongodb',
        alertThreshold: monitors[0]?.alertThreshold,
        connection: monitors[0]?.connection,
      });
    }
  }, [monitorData, user?.id]);

  return {
    loading: isPending,
    monitorInfo,
    notifications,
    validationErrors,
    setMonitorInfo,
    onHandleSubmit,
  };
};
