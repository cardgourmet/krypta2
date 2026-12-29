import { MantineProvider } from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import { TanStackDevtools } from '@tanstack/react-devtools';
import { createRootRouteWithContext, Outlet } from '@tanstack/react-router';
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools';
import { modalRegistry } from '@/modals.consts';
import type { useAuth } from '@/parcels/auth/AuthContext.ts';
import { Logo } from '@/parcels/Logo';
import { AppFrame } from '@/parcels/layout/AppFrame/AppFrame';
import { ModalContextProvider } from '@/parcels/modals/Modal.context';
import { ErrorComponent } from '@/parcels/router/ErrorComponent.tsx';
import SearchHistoryProvider from '@/parcels/search/bar/SearchHistoryProvider/SearchHistoryProvider';
import { SidecarContextProvider } from '@/parcels/sidecar/Sidecar.context';
import TcgProvider from '@/parcels/tcg/TcgProvider';
import { theme } from '../theme';

type RouterContext = {
  auth: ReturnType<typeof useAuth>;
};

export const Route = createRootRouteWithContext<RouterContext>()({
  staticData: {
    breadcrumb: { label: 'nav:home', icon: <Logo height={24} width={24} /> },
  },
  component: () => (
    <>
      <MantineProvider defaultColorScheme="auto" theme={theme}>
        <TcgProvider>
          <SearchHistoryProvider>
            <SidecarContextProvider>
              <ModalContextProvider modals={modalRegistry}>
                <Notifications />
                {/* <App /> */}

                <AppFrame>
                  <Outlet />
                </AppFrame>
              </ModalContextProvider>
            </SidecarContextProvider>

            <TanStackDevtools
              config={{
                triggerHidden: true,
              }}
              plugins={[
                {
                  name: 'Tanstack Router',
                  render: <TanStackRouterDevtoolsPanel />,
                },
              ]}
            />
          </SearchHistoryProvider>
        </TcgProvider>
      </MantineProvider>
    </>
  ),
  errorComponent: ErrorComponent,
});
