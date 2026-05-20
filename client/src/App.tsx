import { useEffect, type PropsWithChildren } from 'react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { AllRoutes } from './AllRoutes';
import { markAuthInitialized } from './features/auth/authSlice';
import { loadCurrentUser } from './features/auth/thunkAuth';
import { tokenStorage } from './features/api/tokenStorage';
import { store, useAppDispatch } from './features/store';

const AuthBootstrap = ({ children }: PropsWithChildren) => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (tokenStorage.getToken()) {
      void dispatch(loadCurrentUser());
      return;
    }

    dispatch(markAuthInitialized());
  }, [dispatch]);

  return children;
};

const App = () => (
  <Provider store={store}>
    <BrowserRouter>
      <AuthBootstrap>
        <AllRoutes />
      </AuthBootstrap>
    </BrowserRouter>
  </Provider>
);

export default App;
