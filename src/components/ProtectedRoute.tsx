import { MonitorContext } from "@/context/MonitorContext";
import { CHECK_CURRENT_USER, LOGOUT_USER } from "@/queries/auth";
import { useMutation, useQuery } from "@apollo/client";
import React, { FC, ReactNode, useContext, useEffect } from "react";
import PageLoader from "./PageLoader";
import { useRouter } from "next/navigation";
import { apolloPersistor } from "@/queries/apolloClient";

interface ProtectedRouteProps {
  children: ReactNode;
}

type NavigateProps = {
  to: string;
  type: string;
};

function Navigate({ to, type }: NavigateProps) {
  const router = useRouter();
  const { dispatch } = useContext(MonitorContext);
  const [logout, { client }] = useMutation(LOGOUT_USER);

  useEffect(() => {
    if (type === "logout") {
      logout().then(async () => {
        dispatch({
          type: "dataUpdate",
          payload: { user: null, notifications: [] },
        });

        await client.clearStore();
        await apolloPersistor?.purge();
      });
    }

    router.push(to);
  }, [dispatch, router, to, type]);

  return null;
}

const ProtectedRoute: FC<ProtectedRouteProps> = ({ children }) => {
  const { dispatch } = useContext(MonitorContext);

  const { data, loading, error } = useQuery(CHECK_CURRENT_USER, {
    fetchPolicy: "network-only",
  });

  useEffect(() => {
    if (data) {
      const { user, notifications } = data.checkCurrentUser;
      dispatch({
        type: "dataUpdate",
        payload: { user, notifications },
      });
    }
  }, [dispatch, data]);

  if (loading) {
    return <PageLoader />;
  } else {
    if (!error && data && data.checkCurrentUser.user) {
      return <div>{children}</div>;
    } else {
      return (
        <>
          <Navigate to="/" type="logout" />
        </>
      );
    }
  }
};

export default ProtectedRoute;
