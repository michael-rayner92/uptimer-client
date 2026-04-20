import { useContext, useEffect, useRef, useState } from 'react';
import { useLazyQuery, useQuery, useSubscription } from '@apollo/client';
import { some } from 'lodash';
import {
  IMonitorDocument,
  IMonitorState,
  IPagination,
  IUseHome,
} from '@/interfaces/monitor.interface';
import {
  getLocalStorageItem,
  setLocalStorageItem,
  showErrorToast,
} from '@/utils/utils';
import { MonitorContext } from '@/context/MonitorContext';
import {
  ENABLE_AUTO_REFRESH,
  GET_USER_MONITORS,
  MONITORS_UPDATED,
} from '@/queries/status';
import { useRouter, useSearchParams } from 'next/navigation';
import { usePagination } from '@/utils/usePagination';

export const useHome = (): IUseHome => {
  const {
    state: { user },
  } = useContext(MonitorContext);

  const [monitors, setMonitors] = useState<IMonitorDocument[]>([]);
  const [monitorState, setMonitorState] = useState<IMonitorState>({
    showModal: false,
    enableRefresh: false,
    autoRefreshLoading: false,
  });

  const monitorsRef = useRef<IMonitorDocument[]>([]);
  const autoMonitorsRef = useRef<IMonitorDocument[]>([]);

  const router = useRouter();
  const searchParams = useSearchParams();
  const params = new URLSearchParams(searchParams.toString());
  const [limit, updateLimit] = usePagination(0, 10);

  const [view, setView] = useState('');
  const { data, loading } = useQuery(GET_USER_MONITORS, {
    skip: !user,
    fetchPolicy: 'network-only',
    variables: { userId: `${user?.id}` },
  });

  const [getUserMonitors] = useLazyQuery(GET_USER_MONITORS, {
    fetchPolicy: 'network-only',
  });

  const [autoRefresh, { data: refreshData }] = useLazyQuery(
    ENABLE_AUTO_REFRESH,
    { fetchPolicy: 'network-only' }
  );

  useSubscription(MONITORS_UPDATED, {
    onData: ({ client, data }) => {
      const { userId, monitors } = data.data.monitorsUpdated;

      if (userId === user?.id) {
        setMonitorState((prevState) => ({
          ...prevState,
          autoRefreshLoading: true,
        }));
        autoMonitorsRef.current = monitors;

        client.cache.updateQuery({ query: GET_USER_MONITORS }, () => {
          return {
            getUserMonitors: {
              __typename: 'MonitorResponse',
              monitors,
            },
          };
        });
      } else {
        setMonitorState((prevState) => ({
          ...prevState,
          autoRefreshLoading: false,
        }));
      }
    },
  });

  const storageViewItem = getLocalStorageItem('view');
  const isRefreshed = JSON.parse(getLocalStorageItem('refresh')) || false;
  const openModal = JSON.parse(`${params.get('open')}`);
  const hasActiveMonitors = some(monitors, (monitor) => monitor.active);

  const refreshMonitors = async () => {
    try {
      if (hasActiveMonitors) {
        setMonitorState((prevState) => ({
          ...prevState,
          autoRefreshLoading: true,
        }));

        const results = await getUserMonitors({
          variables: { userId: `${user?.id}` },
        });
        if (results) {
          monitorsRef.current = results.data.getUserMonitors.monitors;
          setMonitors(results.data.getUserMonitors.monitors);
          setMonitorState((prevState) => ({
            ...prevState,
            autoRefreshLoading: false,
          }));
        }
      } else {
        showErrorToast('No active monitors to refresh.');
      }
    } catch (error) {
      showErrorToast('Failed to refresh monitors.');
    }
  };

  const enableAutoRefresh = async () => {
    try {
      if (hasActiveMonitors) {
        await autoRefresh({
          variables: { userId: `${user?.id}`, refresh: !isRefreshed },
        });

        setMonitorState((prevState) => ({
          ...prevState,
          enableRefresh: !isRefreshed,
        }));

        setLocalStorageItem('refresh', JSON.stringify(!isRefreshed));
      } else {
        showErrorToast('No active monitors to enable auto-refresh.');
      }
    } catch (error) {
      showErrorToast('Failed to enable auto-refresh.');
    }
  };

  const closeUptimeModal = async () => {
    params.delete('open');
    router.push(`/status?${params}`);
  };

  useEffect(() => {
    if (!storageViewItem) {
      setLocalStorageItem('view', JSON.stringify('box'));
    }

    if (isRefreshed === null) {
      setLocalStorageItem('refresh', JSON.stringify(false));
      setMonitorState((prevState) => ({ ...prevState, enableRefresh: false }));
    } else {
      setMonitorState((prevState) => ({
        ...prevState,
        enableRefresh: isRefreshed,
      }));
    }

    setView(storageViewItem || 'box');
  }, [storageViewItem, isRefreshed]);

  useEffect(() => {
    if (data?.getUserMonitors) {
      monitorsRef.current = data.getUserMonitors.monitors;
      setMonitors(data.getUserMonitors.monitors);
    }

    if (refreshData?.autoRefresh) {
      setLocalStorageItem(
        'refresh',
        JSON.stringify(refreshData.autoRefresh.refresh)
      );

      setMonitorState((prevState) => ({
        ...prevState,
        enableRefresh: refreshData.autoRefresh.refresh,
      }));
    }

    if (autoMonitorsRef.current.length > 0) {
      autoMonitorsRef.current = [];
      setMonitorState((prevState) => ({
        ...prevState,
        autoRefreshLoading: true,
      }));
    } else {
      setTimeout(() => {
        setMonitorState((prevState) => ({
          ...prevState,
          autoRefreshLoading: false,
        }));
      }, 1000);
    }
  }, [data, refreshData, autoMonitorsRef.current]);

  return {
    monitorState,
    monitors,
    limit,
    isRefreshed,
    autoMonitorsRef,
    monitorsRef,
    view,
    loading,
    openModal,
    updateLimit,
    setView,
    setMonitors,
    setMonitorState,
    refreshMonitors,
    enableAutoRefresh,
    closeUptimeModal,
  };
};
