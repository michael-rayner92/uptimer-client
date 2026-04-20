import { Dispatch, useContext, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime';
import {
  FetchResult,
  MutationFunctionOptions,
  useMutation,
} from '@apollo/client';
import {
  FacebookAuthProvider,
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
} from 'firebase/auth';
import { AUTH_SOCIAL_USER, LOGIN_USER } from '@/queries/auth';
import { DispatchProps, MonitorContext } from '@/context/MonitorContext';
import { IUserAuth } from '@/interfaces/user.interface';
import { showErrorToast } from '@/utils/utils';
import { loginSchema, LoginType } from '../validations/auth';
import firebaseApp from '../firebase';

export const useLogin = (): IUserAuth => {
  const { dispatch } = useContext(MonitorContext);

  const [validationErrors, setValidationErrors] = useState<LoginType>({
    username: '',
    password: '',
  });

  const router = useRouter();

  const [loginUser, { loading }] = useMutation(LOGIN_USER);

  const onLoginSubmit = async (formData: FormData) => {
    const resultSchema = loginSchema.safeParse(Object.fromEntries(formData));

    if (!resultSchema.success) {
      setValidationErrors({
        username: resultSchema.error.format().username?._errors[0] || '',
        password: resultSchema.error.format().password?._errors[0] || '',
      });
    } else {
      await submitUserData(
        resultSchema.data,
        loginUser,
        dispatch,
        router,
        'email/password'
      );
    }
  };

  return {
    loading,
    validationErrors,
    setValidationErrors,
    onLoginSubmit,
  };
};

export const useSocialLogin = (): IUserAuth => {
  const { dispatch } = useContext(MonitorContext);

  const router = useRouter();

  const [authSocialUser, { loading }] = useMutation(AUTH_SOCIAL_USER);

  const loginWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    const auth = getAuth(firebaseApp);
    auth.useDeviceLanguage();

    const userCredential = await signInWithPopup(auth, provider);

    const nameList = userCredential.user.displayName?.split(' ') || [];
    const data = {
      username: nameList[0],
      email: userCredential.user.email || '',
      socialId: userCredential.user.uid,
      type: 'google',
    };

    await submitUserData(data, authSocialUser, dispatch, router, 'social');
  };

  const loginWithFacebook = async () => {
    const provider = new FacebookAuthProvider();
    const auth = getAuth(firebaseApp);
    auth.useDeviceLanguage();

    const userCredential = await signInWithPopup(auth, provider);

    const nameList = userCredential.user.displayName?.split(' ') || [];
    const data = {
      username: nameList[0],
      email: userCredential.user.email || '',
      socialId: userCredential.user.uid,
      type: 'facebook',
    };

    await submitUserData(data, authSocialUser, dispatch, router, 'social');
  };

  return {
    loading,
    authWithGoogle: loginWithGoogle,
    authWithFacebook: loginWithFacebook,
  };
};

async function submitUserData(
  data: LoginType,
  loginUserMethod: (
    options?: MutationFunctionOptions | undefined
  ) => Promise<FetchResult>,
  dispatch: Dispatch<DispatchProps>,
  router: AppRouterInstance,
  authType: string
) {
  try {
    const variables = authType === 'social' ? { user: data } : data;
    const result = await loginUserMethod({ variables });

    if (result?.data) {
      const { loginUser, authSocialUser } = result.data;

      dispatch({
        type: 'dataUpdate',
        payload: {
          user: authType === 'social' ? authSocialUser.user : loginUser.user,
          notifications:
            authType === 'social'
              ? authSocialUser.notifications
              : loginUser.notifications,
        },
      });

      router.push('/status');
    }
  } catch (error) {
    showErrorToast('Invalid credentials');
  }
}
