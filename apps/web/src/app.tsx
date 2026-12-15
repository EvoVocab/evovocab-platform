import * as React from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { RouterProvider } from '@tanstack/react-router';
import { GoogleOAuthProvider } from '@react-oauth/google';
import {
  TanStackRouterDevelopmentTools,
  ThemeProvider,
  Toaster,
  TooltipProvider,
  type FunctionComponent,
} from '@evovocab/ui';
import type { TanstackRouter } from './main';
import { queryClient } from './config/query-client';

type AppProps = { router: TanstackRouter };

const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

const App = ({ router }: AppProps): FunctionComponent => {
  const [deplayTooltip] = React.useState(500);
  const [closeDeplayTooltip] = React.useState(500);
  const [timeoutTooltip] = React.useState(400);

  return (
    <GoogleOAuthProvider clientId={clientId}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider defaultTheme="dark" storageKey="evovocab-ui-theme">
          <TooltipProvider
            closeDelay={closeDeplayTooltip}
            delay={deplayTooltip}
            timeout={timeoutTooltip}
          >
            <RouterProvider router={router} />
          </TooltipProvider>

          <TanStackRouterDevelopmentTools
            initialIsOpen={false}
            position="bottom-left"
            router={router}
          />
          <Toaster richColors position="top-center" />
        </ThemeProvider>
        <ReactQueryDevtools initialIsOpen={false} position="bottom" />
      </QueryClientProvider>
    </GoogleOAuthProvider>
  );
};

export default App;
