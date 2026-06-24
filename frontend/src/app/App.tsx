import { AppProviders } from "@/app/providers/AppProviders";
import { AppRoutes } from "@/app/router";
import { Layout } from "@/widgets/layout";
import { ErrorBoundary } from "@/components/shared/ErrorBoundary";
import { OnboardingTour } from "@/features/onboarding";
import { CopyToastProvider } from "@/features/copy-toast";
import { DailyCheckIn } from "@/features/promo";
import { CornerPromo } from "@/features/promo";
import { GlobalStatusBar } from "@/widgets/generation-queue";
import { Toaster } from "sonner";
import { useTheme } from "@/shared/lib/useTheme";
import { MotionConfig } from "framer-motion";

export default function App() {
  const { theme } = useTheme();

  return (
    <AppProviders>
      <MotionConfig reducedMotion="user">
        <Layout>
          <ErrorBoundary>
            <AppRoutes />
          </ErrorBoundary>
        </Layout>
        <OnboardingTour />
      <CopyToastProvider />
      <DailyCheckIn />
      <CornerPromo />
      <GlobalStatusBar />
      <Toaster theme={theme} position="bottom-right" />
      </MotionConfig>
    </AppProviders>
  );
}
