import { useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import ServicesSection from './ServicesSection';
import AvailabilitySection from './AvailabilitySection';
import {
  Shield,
  FileText,
  Truck,
  CheckCircle,
  ArrowRight,
  Star,
  Users,
  Award,
} from 'lucide-react';

export default function Homepage() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const isAuthenticated = !!identity;

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section
        className="relative min-h-[600px] flex items-center justify-center overflow-hidden"
        style={{
          backgroundImage: 'url(/assets/generated/hero-truck.dim_1920x600.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="absolute inset-0 bg-navy-900/75" />
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-gold-500/20 border border-gold-500/40 rounded-full px-4 py-2 mb-6">
            <Star className="w-4 h-4 text-gold-400" />
            <span className="text-gold-300 text-sm font-medium">Trusted Truck Insurance Management</span>
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
            Oversear Consultech
            <span className="block text-gold-400">Private Limited</span>
          </h1>
          <p className="text-navy-200 text-lg md:text-xl mb-8 max-w-2xl mx-auto leading-relaxed">
            Professional truck insurance management portal. Manage your fleet's insurance policies, certificates, and quotations — all in one secure place.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {isAuthenticated ? (
              <Button
                size="lg"
                onClick={() => navigate({ to: '/dashboard' })}
                className="bg-gold-500 hover:bg-gold-600 text-navy-900 font-bold px-8"
              >
                <LayoutDashboardIcon className="w-5 h-5 mr-2" />
                Go to Dashboard
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            ) : (
              <>
                <Button
                  size="lg"
                  onClick={() => navigate({ to: '/login' })}
                  className="bg-gold-500 hover:bg-gold-600 text-navy-900 font-bold px-8"
                >
                  <Shield className="w-5 h-5 mr-2" />
                  Sign In to Portal
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => navigate({ to: '/register' })}
                  className="border-white/40 text-white hover:bg-white/10 px-8"
                >
                  <Users className="w-5 h-5 mr-2" />
                  Create Account
                </Button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Trust Strip */}
      <section className="bg-gold-500 py-4">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex flex-wrap items-center justify-center gap-6 md:gap-10">
            {[
              { icon: Shield, text: 'Secure & Encrypted' },
              { icon: FileText, text: 'Digital Certificates' },
              { icon: Truck, text: 'Fleet Management' },
              { icon: Award, text: 'Trusted by Businesses' },
              { icon: CheckCircle, text: 'Instant Access' },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-2 text-navy-900">
                <Icon className="w-4 h-4" />
                <span className="text-sm font-semibold">{text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services Section */}
      <ServicesSection />

      {/* Availability Section */}
      <AvailabilitySection />

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-navy-900 to-navy-800 py-16 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Manage Your Fleet Insurance?
          </h2>
          <p className="text-navy-300 text-lg mb-8">
            Join Oversear Consultech's secure portal and streamline your truck insurance management today.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {!isAuthenticated && (
              <>
                <Button
                  size="lg"
                  onClick={() => navigate({ to: '/login' })}
                  className="bg-gold-500 hover:bg-gold-600 text-navy-900 font-bold"
                >
                  <Shield className="w-5 h-5 mr-2" />
                  Sign In Now
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => navigate({ to: '/register' })}
                  className="border-gold-500/50 text-gold-400 hover:bg-gold-500/10"
                >
                  <Users className="w-5 h-5 mr-2" />
                  Register Free
                </Button>
              </>
            )}
            {isAuthenticated && (
              <Button
                size="lg"
                onClick={() => navigate({ to: '/dashboard' })}
                className="bg-gold-500 hover:bg-gold-600 text-navy-900 font-bold"
              >
                Go to Dashboard
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

// Inline icon component to avoid import issues
function LayoutDashboardIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="7" height="9" x="3" y="3" rx="1" />
      <rect width="7" height="5" x="14" y="3" rx="1" />
      <rect width="7" height="9" x="14" y="12" rx="1" />
      <rect width="7" height="5" x="3" y="16" rx="1" />
    </svg>
  );
}
