import { Clock, Globe, Lock, Zap, CheckCircle, HeadphonesIcon, RefreshCw, Database } from 'lucide-react';

const stats = [
  { value: '24/7', label: 'Always Available' },
  { value: '100%', label: 'Uptime Guarantee' },
  { value: '<1s', label: 'Document Access' },
  { value: '∞', label: 'Storage Capacity' },
];

const benefits = [
  {
    icon: Clock,
    title: 'Round-the-Clock Access',
    description: 'Access your certificates at any hour, any day of the year — no business hours restrictions.',
  },
  {
    icon: Globe,
    title: 'Access from Anywhere',
    description: 'Retrieve your documents from any device, anywhere in the world with an internet connection.',
  },
  {
    icon: Lock,
    title: 'Bank-Grade Security',
    description: 'Your documents are protected with enterprise-level encryption and decentralized storage.',
  },
  {
    icon: Zap,
    title: 'Instant Retrieval',
    description: 'No waiting, no delays. Download your certificates instantly whenever you need them.',
  },
  {
    icon: RefreshCw,
    title: 'Always Up-to-Date',
    description: 'Certificates are automatically updated when your administrator uploads new versions.',
  },
  {
    icon: Database,
    title: 'Permanent Storage',
    description: 'Documents are stored on immutable infrastructure — your records are never lost or deleted.',
  },
];

const trustBadges = [
  { icon: CheckCircle, label: 'Verified Platform' },
  { icon: Lock, label: 'Encrypted Storage' },
  { icon: HeadphonesIcon, label: 'Dedicated Support' },
  { icon: Globe, label: 'Global Access' },
];

export default function AvailabilitySection() {
  return (
    <section className="py-20 bg-gradient-to-br from-corporate-navy via-corporate-navy-light to-corporate-navy">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-14">
          <span className="inline-block text-corporate-gold font-semibold text-sm uppercase tracking-widest mb-3">
            Always On
          </span>
          <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-4">
            Available When You Need It Most
          </h2>
          <p className="text-white/70 text-lg max-w-2xl mx-auto">
            Our platform is built for reliability. Your fleet documents are always accessible,
            secure, and ready for inspection.
          </p>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="text-center bg-white/5 border border-white/10 rounded-sm p-6 backdrop-blur-sm"
            >
              <div className="text-4xl font-display font-bold text-corporate-gold mb-2">
                {stat.value}
              </div>
              <div className="text-white/70 text-sm font-medium">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Benefits Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-14">
          {benefits.map((benefit, index) => {
            const Icon = benefit.icon;
            return (
              <div
                key={index}
                className="flex gap-4 bg-white/5 border border-white/10 rounded-sm p-6 hover:bg-white/10 transition-colors"
              >
                <div className="flex-shrink-0 w-10 h-10 bg-corporate-gold/20 rounded-sm flex items-center justify-center">
                  <Icon className="h-5 w-5 text-corporate-gold" />
                </div>
                <div>
                  <h3 className="text-white font-semibold text-sm mb-1">{benefit.title}</h3>
                  <p className="text-white/60 text-sm leading-relaxed">{benefit.description}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Trust Badge Strip */}
        <div className="border-t border-white/10 pt-10">
          <p className="text-center text-white/50 text-xs uppercase tracking-widest mb-6">
            Why businesses trust us
          </p>
          <div className="flex flex-wrap justify-center gap-6">
            {trustBadges.map((badge, index) => {
              const Icon = badge.icon;
              return (
                <div
                  key={index}
                  className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-5 py-2"
                >
                  <Icon className="h-4 w-4 text-corporate-gold" />
                  <span className="text-white/80 text-sm font-medium">{badge.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
