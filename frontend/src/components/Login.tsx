import { useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useIsCallerAdmin } from '../hooks/useIsCallerAdmin';
import { useGetCallerUserProfile } from '../hooks/useGetCallerUserProfile';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Truck, Shield, Users, Settings, FileText, CheckCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function Login() {
  const navigate = useNavigate();
  const { identity, login, loginStatus } = useInternetIdentity();
  const { data: isAdmin, isLoading: adminLoading } = useIsCallerAdmin();
  const { data: userProfile, isFetched: profileFetched } = useGetCallerUserProfile();

  const isAuthenticated = !!identity;
  const isLoggingIn = loginStatus === 'logging-in';

  useEffect(() => {
    if (isAuthenticated && !adminLoading && profileFetched) {
      if (isAdmin) {
        navigate({ to: '/admin' });
      } else if (userProfile) {
        navigate({ to: '/dashboard' });
      }
    }
  }, [isAuthenticated, isAdmin, adminLoading, profileFetched, userProfile, navigate]);

  const handleLogin = async () => {
    try {
      await login();
    } catch (error: unknown) {
      const err = error as Error;
      if (err.message === 'User is already authenticated') {
        // Already authenticated, redirect will happen via useEffect
      } else {
        toast.error('Login failed. Please try again.');
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-14 h-14 bg-gold-500 rounded-xl flex items-center justify-center shadow-lg">
              <Truck className="w-8 h-8 text-navy-900" />
            </div>
            <div className="text-left">
              <p className="text-gold-400 font-bold text-xl leading-tight">Oversear Consultech</p>
              <p className="text-navy-300 text-sm">Private Limited</p>
            </div>
          </div>
          <h1 className="text-white text-3xl font-bold">Truck Insurance Portal</h1>
          <p className="text-navy-300 mt-2">Secure, professional insurance management for your fleet</p>
        </div>

        {/* Login Cards */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {/* User Login */}
          <Card className="bg-white/10 backdrop-blur border-navy-700 hover:border-gold-500/50 transition-colors">
            <CardHeader>
              <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center mb-3">
                <Users className="w-6 h-6 text-blue-400" />
              </div>
              <CardTitle className="text-white">User Login</CardTitle>
              <CardDescription className="text-navy-300">
                For truck owners and customers to manage their insurance policies and certificates
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 mb-6">
                {['View truck details & insurance status', 'Download insurance certificates', 'Request insurance quotations', 'Track quotation approvals'].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-navy-200 text-sm">
                    <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
              <Button
                onClick={handleLogin}
                disabled={isLoggingIn}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold"
              >
                {isLoggingIn ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Signing In...</>
                ) : (
                  <><Shield className="w-4 h-4 mr-2" /> Sign In as User</>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Admin Login */}
          <Card className="bg-white/10 backdrop-blur border-navy-700 hover:border-gold-500/50 transition-colors">
            <CardHeader>
              <div className="w-12 h-12 bg-gold-500/20 rounded-lg flex items-center justify-center mb-3">
                <Settings className="w-6 h-6 text-gold-400" />
              </div>
              <CardTitle className="text-white">Admin Login</CardTitle>
              <CardDescription className="text-navy-300">
                For Oversear Consultech administrators to manage users, trucks, and insurance operations
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 mb-6">
                {['Manage users & truck records', 'Upload insurance certificates', 'Process quotation requests', 'Full system administration'].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-navy-200 text-sm">
                    <CheckCircle className="w-4 h-4 text-gold-400 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
              <Button
                onClick={handleLogin}
                disabled={isLoggingIn}
                className="w-full bg-gold-500 hover:bg-gold-600 text-navy-900 font-semibold"
              >
                {isLoggingIn ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Signing In...</>
                ) : (
                  <><Settings className="w-4 h-4 mr-2" /> Sign In as Admin</>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Register Link */}
        <div className="text-center">
          <p className="text-navy-300">
            New to Oversear Consultech?{' '}
            <button
              onClick={() => navigate({ to: '/register' })}
              className="text-gold-400 hover:text-gold-300 font-semibold underline underline-offset-2"
            >
              Create an Account
            </button>
          </p>
        </div>

        {/* Features Strip */}
        <div className="mt-10 grid grid-cols-3 gap-4">
          {[
            { icon: Shield, label: 'Secure & Encrypted', desc: 'Internet Identity auth' },
            { icon: FileText, label: 'Digital Certificates', desc: 'PDF management' },
            { icon: Truck, label: 'Fleet Management', desc: 'All trucks in one place' },
          ].map(({ icon: Icon, label, desc }) => (
            <div key={label} className="text-center p-4 bg-white/5 rounded-lg border border-navy-700">
              <Icon className="w-6 h-6 text-gold-400 mx-auto mb-2" />
              <p className="text-white text-sm font-medium">{label}</p>
              <p className="text-navy-400 text-xs">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
