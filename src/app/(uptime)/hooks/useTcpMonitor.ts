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
import { tcpSchemaValidation } from '../components/validations/tcp';

export const useTcpCreate = (): IUseUptime => {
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
    type: 'tcp',
    alertThreshold: 0,
    connection: '',
    port: 0,
    timeout: 0,
    responseTime: 0,
  });

  const updateMonitorValues = (): IMonitorDocument => {
    return {
      ...monitorInfo,
      userId: user?.id!,
      connection:
        monitorInfo.connection === 'none' || monitorInfo.connection === ''
          ? 'established'
          : monitorInfo.connection,
      timeout:
        typeof monitorInfo.timeout === 'number' && monitorInfo.timeout > 0
          ? monitorInfo.timeout
          : 3000,
      responseTime:
        parseInt(`${monitorInfo.responseTime}`) > 0
          ? JSON.stringify(monitorInfo.responseTime)
          : JSON.stringify(2000),
    };
  };

  const onHandleSubmit = () => {
    startTransition(async () => {
      try {
        const resultSchema = tcpSchemaValidation(monitorInfo);
        setValidationErrors(resultSchema);

        if (!Object.values(resultSchema).length) {
          const updatedMonitor = updateMonitorValues();
          const result = await createMonitor({
            variables: { monitor: updatedMonitor },
          });

          if (result) {
            router.push('/status');
            showSuccessToast('TCP Monitor created successfully.');
          }
        }
      } catch (error) {
        showErrorToast('Error creating TCP Monitor.');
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

export const useTcpEdit = (monitorId: string): IUseUptime => {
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
    type: 'tcp',
    alertThreshold: 0,
    connection: '',
    port: 0,
    timeout: 0,
    responseTime: 0,
  });

  const updateMonitorValues = (): IMonitorDocument => {
    return {
      ...monitorInfo,
      userId: user?.id!,
      connection:
        monitorInfo.connection === 'none' || monitorInfo.connection === ''
          ? 'established'
          : monitorInfo.connection,
      timeout:
        typeof monitorInfo.timeout === 'number' && monitorInfo.timeout > 0
          ? monitorInfo.timeout
          : 3000,
      responseTime:
        parseInt(`${monitorInfo.responseTime}`) > 0
          ? JSON.stringify(monitorInfo.responseTime)
          : JSON.stringify(2000),
    };
  };

  const onHandleSubmit = () => {
    startTransition(async () => {
      try {
        const resultSchema = tcpSchemaValidation(monitorInfo);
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
            showSuccessToast('TCP Monitor updated successfully.');
          }
        }
      } catch (error) {
        showErrorToast('Error updating TCP Monitor.');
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
        type: 'tcp',
        alertThreshold: monitors[0]?.alertThreshold,
        connection: monitors[0]?.connection,
        port: monitors[0]?.port,
        timeout: monitors[0]?.timeout,
        responseTime: monitors[0]?.responseTime,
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
