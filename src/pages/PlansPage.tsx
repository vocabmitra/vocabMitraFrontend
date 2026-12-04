import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { PricingPlansView } from '../components/subscription/PricingPlansView';
import { ProfileSidebar } from '../components/layout/ProfileLayout';
import { useAuthStore } from '../store/useAuthStore';
import { isAdminRole } from '../types';

export default function PlansPage() {
  const { isAuthenticated, token, user } = useAuthStore();
  const isLoggedIn = Boolean(isAuthenticated && token);
  const showProfileSidebar = isLoggedIn && !isAdminRole(user?.role);

  return (
    <>
      <Navbar />
      {showProfileSidebar ? (
        <div className="w-full">
          <div className="w-full max-w-[1500px] mx-auto flex flex-col md:flex-row min-h-[calc(100vh-80px)]">
            <ProfileSidebar />
            <main className="flex-1 py-8 px-4 sm:px-6 md:px-8 overflow-y-auto min-w-0">
              <PricingPlansView />
            </main>
          </div>
        </div>
      ) : (
        <main className="min-h-[calc(100vh-80px)] py-10 px-4 sm:px-6 md:px-8">
          <PricingPlansView />
        </main>
      )}
      <Footer />
    </>
  );
}
