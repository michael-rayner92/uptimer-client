import { Dispatch, use, useContext, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  FetchResult,
  MutationFunctionOptions,
  useMutation,
} from '@apollo/client';
import { AUTH_SOCIAL_USER, REGISTER_USER } from '@/queries/auth';
import { IUserAuth } from '@/interfaces/user.interface';
import { LoginType, registerSchema, RegisterType } from '../validations/auth';
import { showErrorToast } from '@/utils/utils';
import { DispatchProps, MonitorContext } from '@/context/MonitorContext';
import {
  getAuth,
  FacebookAuthProvider,
  GoogleAuthProvider,
  signInWithPopup,
} from 'firebase/auth';
import firebaseApp from '../firebase';
import { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime';

export const useRegister = (): IUserAuth => {
  const { dispatch } = useContext(MonitorContext);

  const [validationErrors, setValidationErrors] = useState<
    RegisterType | LoginType
  >({
    username: '',
    password: '',
    email: '',
  });

  const router = useRouter();

  const [registerUser, { loading }] = useMutation(REGISTER_USER);

  const onRegisterSubmit = async (formData: FormData) => {
    const resultSchema = registerSchema.safeParse(Object.fromEntries(formData));

    if (!resultSchema.success) {
      setValidationErrors({
        username: resultSchema.error.format().username?._errors[0] || '',
        password: resultSchema.error.format().password?._errors[0] || '',
        email: resultSchema.error.format().email?._errors[0] || '',
      });
    } else {
      await submitUserData(resultSchema.data, registerUser, dispatch, router);
    }
  };

  return {
    loading,
    validationErrors,
    setValidationErrors,
    onRegisterSubmit,
  };
};

export const useSocialRegister = (): IUserAuth => {
  const { dispatch } = useContext(MonitorContext);

  const router = useRouter();

  const [authSocialUser, { loading }] = useMutation(AUTH_SOCIAL_USER);

  const registerWithGoogle = async () => {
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

    await submitUserData(data, authSocialUser, dispatch, router);
  };

  const registerWithFacebook = async () => {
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

    await submitUserData(data, authSocialUser, dispatch, router);
  };

  return {
    loading,
    authWithGoogle: registerWithGoogle,
    authWithFacebook: registerWithFacebook,
  };
};

async function submitUserData(
  data: RegisterType,
  registerUserMethod: (
    options?: MutationFunctionOptions | undefined
  ) => Promise<FetchResult>,
  dispatch: Dispatch<DispatchProps>,
  router: AppRouterInstance
) {
  try {
    const result = await registerUserMethod({ variables: { user: data } });

    if (result?.data) {
      const { registerUser, authSocialUser } = result.data;

      dispatch({
        type: 'dataUpdate',
        payload: {
          user: registerUser ? registerUser.user : authSocialUser.user,
          notifications: registerUser
            ? registerUser.notifications
            : authSocialUser.notifications,
        },
      });

      router.push('/status');
    }
  } catch (error) {
    showErrorToast('Invalid credentials');
  }
}
