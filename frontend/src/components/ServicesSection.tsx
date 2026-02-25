import {
  FileText,
  Upload,
  Download,
  Truck,
  Shield,
  Clock,
  CheckCircle,
  Users,
} from 'lucide-react';

const services = [
  {
    icon: FileText,
    title: 'Certificate Management',
    description:
      'Centralized storage and management of all your truck compliance certificates with version control and audit trails.',
  },
  {
    icon: Upload,
    title: 'Document Upload',
    description:
      'Admins can securely upload PDF certificates directly to truck profiles, with automatic supersession of outdated documents.',
  },
  {
    icon: Download,
    title: 'Instant Downloads',
    description:
      'Access and download your active certificates anytime from your personal dashboard with a single click.',
  },
  {
    icon: Truck,
    title: 'Fleet Tracking',
    description:
      'Manage multiple trucks under one account. Track registration dates, models, and ownership details effortlessly.',
  },
  {
    icon: Shield,
    title: 'Secure Storage',
    description:
      'All documents are stored on a decentralized, tamper-proof infrastructure ensuring maximum security and integrity.',
  },
  {
    icon: Clock,
    title: '24/7 Access',
    description:
      'Your certificates are available around the clock. No downtime, no waiting — access your documents whenever you need them.',
  },
  {
    icon: CheckCircle,
    title: 'Compliance Assurance',
    description:
      'Stay compliant with regulatory requirements. Get notified when certificates are updated or renewed by your administrator.',
  },
  {
    icon: Users,
    title: 'Multi-User Support',
    description:
      'Role-based access control for admins and customers ensures the right people see the right documents at all times.',
  },
];

export default function ServicesSection() {
  return (
    <section className="py-20 bg-background">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-14">
          <span className="inline-block text-corporate-gold font-semibold text-sm uppercase tracking-widest mb-3">
            What We Offer
          </span>
          <h2 className="text-3xl md:text-4xl font-display font-bold text-corporate-navy mb-4">
            Comprehensive Fleet Services
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Everything you need to manage your fleet's documentation and compliance in one secure platform.
          </p>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {services.map((service, index) => {
            const Icon = service.icon;
            return (
              <div
                key={index}
                className="group bg-card border border-border rounded-sm p-6 hover:border-corporate-gold/50 hover:shadow-medium transition-all duration-300"
              >
                <div className="w-12 h-12 bg-corporate-navy/10 rounded-sm flex items-center justify-center mb-4 group-hover:bg-corporate-gold/10 transition-colors">
                  <Icon className="h-6 w-6 text-corporate-navy group-hover:text-corporate-gold transition-colors" />
                </div>
                <h3 className="text-base font-display font-semibold text-corporate-navy mb-2">
                  {service.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {service.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Bottom CTA Strip */}
        <div className="mt-14 bg-corporate-navy/5 border border-corporate-navy/10 rounded-sm p-8 text-center">
          <p className="text-corporate-navy font-semibold text-lg mb-2">
            Ready to streamline your fleet documentation?
          </p>
          <p className="text-muted-foreground text-sm">
            Contact your administrator to set up your account and get started today.
          </p>
        </div>
      </div>
    </section>
  );
}
