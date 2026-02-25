import { ReactNode } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useIsCallerAdmin } from '../hooks/useIsCallerAdmin';
import { useGetCallerUserProfile } from '../hooks/useGetCallerUserProfile';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import {
  Truck,
  Menu,
  LogOut,
  LayoutDashboard,
  Settings,
  Home,
  Heart,
} from 'lucide-react';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const navigate = useNavigate();
  const { identity, clear, loginStatus } = useInternetIdentity();
  const { data: isAdmin } = useIsCallerAdmin();
  const { data: userProfile } = useGetCallerUserProfile();
  const queryClient = useQueryClient();

  const isAuthenticated = !!identity;
  const isLoggingIn = loginStatus === 'logging-in';

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
    navigate({ to: '/' });
  };

  const navLinks = [
    { label: 'Home', path: '/', icon: Home, show: true },
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, show: isAuthenticated && !isAdmin },
    { label: 'Admin Panel', path: '/admin', icon: Settings, show: isAuthenticated && isAdmin },
  ].filter((l) => l.show);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-navy-900 border-b border-navy-700 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          {/* Logo */}
          <button
            onClick={() => navigate({ to: '/' })}
            className="flex items-center gap-3 hover:opacity-90 transition-opacity"
          >
            <img
              src="/assets/generated/oversear-logo.dim_180x60.png"
              alt="Oversear Consultech"
              className="h-10 w-auto object-contain"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.style.display = 'none';
              }}
            />
            <div className="hidden sm:block">
              <p className="text-gold-400 font-bold text-sm leading-tight">Oversear Consultech</p>
              <p className="text-navy-400 text-xs">Private Limited</p>
            </div>
          </button>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map(({ label, path, icon: Icon }) => (
              <button
                key={path}
                onClick={() => navigate({ to: path })}
                className="flex items-center gap-2 px-3 py-2 rounded-md text-navy-200 hover:text-white hover:bg-navy-700 transition-colors text-sm"
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </nav>

          {/* Right Side */}
          <div className="flex items-center gap-3">
            {isAuthenticated && userProfile && (
              <div className="hidden md:block text-right">
                <p className="text-white text-sm font-medium">{userProfile.name}</p>
                <p className="text-navy-400 text-xs">{isAdmin ? 'Administrator' : 'Customer'}</p>
              </div>
            )}

            {isAuthenticated ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                className="text-navy-300 hover:text-white hover:bg-navy-700"
              >
                <LogOut className="w-4 h-4 mr-1" />
                <span className="hidden sm:inline">Logout</span>
              </Button>
            ) : (
              <Button
                size="sm"
                onClick={() => navigate({ to: '/login' })}
                disabled={isLoggingIn}
                className="bg-gold-500 hover:bg-gold-600 text-navy-900 font-semibold"
              >
                Sign In
              </Button>
            )}

            {/* Mobile Menu */}
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden text-navy-300 hover:text-white">
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="bg-navy-900 border-navy-700 w-64">
                <div className="flex flex-col gap-2 mt-6">
                  {isAuthenticated && userProfile && (
                    <div className="px-3 py-3 bg-navy-800 rounded-lg mb-4">
                      <p className="text-white font-medium">{userProfile.name}</p>
                      <p className="text-navy-400 text-xs">{isAdmin ? 'Administrator' : 'Customer'}</p>
                    </div>
                  )}
                  {navLinks.map(({ label, path, icon: Icon }) => (
                    <button
                      key={path}
                      onClick={() => navigate({ to: path })}
                      className="flex items-center gap-3 px-3 py-2 rounded-md text-navy-200 hover:text-white hover:bg-navy-700 transition-colors text-sm text-left"
                    >
                      <Icon className="w-4 h-4" />
                      {label}
                    </button>
                  ))}
                  {isAuthenticated && (
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-3 px-3 py-2 rounded-md text-red-400 hover:text-red-300 hover:bg-navy-700 transition-colors text-sm text-left mt-2"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-navy-900 border-t border-navy-700 text-white">
        <div className="max-w-7xl mx-auto px-4 py-10">
          <div className="grid md:grid-cols-3 gap-8 mb-8">
            {/* Brand */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 bg-gold-500 rounded-md flex items-center justify-center">
                  <Truck className="w-4 h-4 text-navy-900" />
                </div>
                <div>
                  <p className="text-gold-400 font-bold text-sm">Oversear Consultech</p>
                  <p className="text-navy-400 text-xs">Private Limited</p>
                </div>
              </div>
              <p className="text-navy-400 text-sm leading-relaxed">
                Professional truck insurance management solutions for fleet owners across India.
              </p>
            </div>

            {/* Services */}
            <div>
              <h3 className="text-white font-semibold mb-3 text-sm uppercase tracking-wide">Services</h3>
              <ul className="space-y-2 text-navy-400 text-sm">
                <li>Insurance Certificate Management</li>
                <li>Fleet Insurance Quotations</li>
                <li>Policy Renewal Services</li>
                <li>Document Management</li>
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h3 className="text-white font-semibold mb-3 text-sm uppercase tracking-wide">Contact</h3>
              <ul className="space-y-2 text-navy-400 text-sm">
                <li>Oversear Consultech Pvt. Ltd.</li>
                <li>India</li>
                <li>info@oversearconsultech.com</li>
              </ul>
            </div>
          </div>

          <div className="border-t border-navy-700 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-navy-400 text-sm">
              © {new Date().getFullYear()} Oversear Consultech Private Limited. All rights reserved.
            </p>
            <p className="text-navy-400 text-sm flex items-center gap-1">
              Built with <Heart className="w-3 h-3 text-gold-400 fill-gold-400" /> using{' '}
              <a
                href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-gold-400 hover:text-gold-300 transition-colors"
              >
                caffeine.ai
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
