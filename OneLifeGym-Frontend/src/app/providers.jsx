import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import ErrorBoundary from "@/components/feedback/ErrorBoundary";
import { UserProvider } from "@/app/context/UserContext";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      gcTime: 5 * 60_000,
      refetchOnWindowFocus: true,
      retry: (failures, error) => failures < 1 && (!error.response || error.response.status >= 500),
    },
  },
});

// Every app-wide provider lives here, so App.jsx stays tiny.
export default function AppProviders({ children }) {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <UserProvider>
          <BrowserRouter>
            <Toaster toastOptions={{
              style: {
                background: 'var(--toast-background, #fff)',
                color: 'var(--toast-foreground, #363636)',
              },
            }} />
            {children}
          </BrowserRouter>
        </UserProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
