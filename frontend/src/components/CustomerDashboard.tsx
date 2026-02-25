import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetCallerUserProfile } from '../hooks/useGetCallerUserProfile';
import { useGetUserTrucks } from '../hooks/useGetUserTrucks';
import { useGetActiveCertificates } from '../hooks/useGetActiveCertificates';
import { useDownloadCertificate } from '../hooks/useDownloadCertificate';
import { useGetUserQuotations } from '../hooks/useGetUserQuotations';
import { Truck, InsuranceQuote, QuoteStatus, InsuranceType, Certificate } from '../backend';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Truck as TruckIcon,
  FileText,
  Download,
  Plus,
  Calendar,
  AlertCircle,
  CheckCircle,
  Clock,
  XCircle,
  Loader2,
} from 'lucide-react';
import QuoteRequestForm from './QuoteRequestForm';
import { generateQuotationPDF } from '../utils/generateQuotationPDF';

function TruckCard({ truck }: { truck: Truck }) {
  const { data: certificates, isLoading: certsLoading } = useGetActiveCertificates(truck.id);
  const downloadMutation = useDownloadCertificate();

  const now = Date.now();
  // insuranceExpiryDate is stored as Unix seconds (bigint)
  const expiryMs = Number(truck.insuranceExpiryDate) * 1000;
  const hasExpiry = truck.insuranceExpiryDate !== BigInt(0);
  const isActive = hasExpiry && expiryMs > now;
  const expiryDate = hasExpiry
    ? new Date(expiryMs).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
    : 'N/A';

  // Only show the latest (first) active certificate
  const activeCert: Certificate | null = certificates && certificates.length > 0 ? certificates[0] : null;

  return (
    <Card className="border-navy-200 shadow-sm">
      <CardHeader className="pb-3 bg-gradient-to-r from-navy-50 to-navy-100 rounded-t-lg">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-navy-700 rounded-lg flex items-center justify-center">
              <TruckIcon className="w-5 h-5 text-gold-400" />
            </div>
            <div>
              <CardTitle className="text-navy-800 text-lg">{truck.truckNumber}</CardTitle>
              <p className="text-navy-500 text-sm">{truck.model}</p>
            </div>
          </div>
          {hasExpiry && (
            <Badge
              className={
                isActive
                  ? 'bg-green-100 text-green-700 border-green-200'
                  : 'bg-red-100 text-red-700 border-red-200'
              }
            >
              {isActive ? (
                <><CheckCircle className="w-3 h-3 mr-1" />Active</>
              ) : (
                <><XCircle className="w-3 h-3 mr-1" />Expired</>
              )}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div>
            <p className="text-xs text-navy-400 uppercase tracking-wide">Registration No.</p>
            <p className="text-navy-700 font-medium text-sm">{truck.registrationNumber || 'N/A'}</p>
          </div>
          <div>
            <p className="text-xs text-navy-400 uppercase tracking-wide">Owner</p>
            <p className="text-navy-700 font-medium text-sm">{truck.ownerName || 'N/A'}</p>
          </div>
          <div>
            <p className="text-xs text-navy-400 uppercase tracking-wide">Engine No.</p>
            <p className="text-navy-700 font-medium text-sm">{truck.engineNumber || 'N/A'}</p>
          </div>
          <div>
            <p className="text-xs text-navy-400 uppercase tracking-wide">Chassis No.</p>
            <p className="text-navy-700 font-medium text-sm">{truck.chassisNumber || 'N/A'}</p>
          </div>
          <div>
            <p className="text-xs text-navy-400 uppercase tracking-wide">Policy Number</p>
            <p className="text-navy-700 font-medium text-sm">{truck.insurancePolicyNumber || 'N/A'}</p>
          </div>
          <div>
            <p className="text-xs text-navy-400 uppercase tracking-wide">Expiry Date</p>
            <p
              className={`font-medium text-sm flex items-center gap-1 ${
                !hasExpiry ? 'text-navy-500' : isActive ? 'text-green-600' : 'text-red-600'
              }`}
            >
              <Calendar className="w-3 h-3" />
              {expiryDate}
            </p>
          </div>
        </div>

        {/* Certificate Section */}
        <div className="border-t border-navy-100 pt-3">
          <p className="text-xs text-navy-400 uppercase tracking-wide mb-2 flex items-center gap-1">
            <FileText className="w-3 h-3" /> Insurance Certificate
          </p>
          {certsLoading ? (
            <Skeleton className="h-9 w-full" />
          ) : activeCert ? (
            <Button
              size="sm"
              variant="outline"
              className="w-full border-navy-300 text-navy-700 hover:bg-navy-50"
              onClick={() =>
                downloadMutation.mutate({
                  id: activeCert.id,
                  certificateName: activeCert.certificateName,
                  fileData: activeCert.fileData,
                })
              }
              disabled={downloadMutation.isPending}
            >
              {downloadMutation.isPending ? (
                <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Downloading...</>
              ) : (
                <><Download className="w-4 h-4 mr-2" />Download Certificate</>
              )}
            </Button>
          ) : (
            <p className="text-navy-400 text-sm italic">No certificate uploaded yet</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function QuotationStatusBadge({ status }: { status: QuoteStatus }) {
  if (status.__kind__ === 'pending') {
    return (
      <Badge className="bg-yellow-100 text-yellow-700 border-yellow-200">
        <Clock className="w-3 h-3 mr-1" />Pending
      </Badge>
    );
  }
  if (status.__kind__ === 'approved') {
    return (
      <Badge className="bg-green-100 text-green-700 border-green-200">
        <CheckCircle className="w-3 h-3 mr-1" />Approved
      </Badge>
    );
  }
  if (status.__kind__ === 'rejected') {
    return (
      <Badge className="bg-red-100 text-red-700 border-red-200">
        <XCircle className="w-3 h-3 mr-1" />Rejected
      </Badge>
    );
  }
  return null;
}

function QuotationCard({ quote, trucks }: { quote: InsuranceQuote; trucks: Truck[] }) {
  const truck = trucks.find((t) => t.id === quote.truckId);

  // InsuranceType is an enum: InsuranceType.new_ = "new", InsuranceType.renewal = "renewal"
  const insuranceTypeLabel =
    quote.insuranceType === InsuranceType.new_ ? 'New Policy' : 'Renewal';

  const handleDownloadPDF = () => {
    const premium = quote.status.__kind__ === 'approved' ? Number(quote.status.approved) : 0;
    generateQuotationPDF({
      quoteId: Number(quote.id),
      truckNumber: truck?.truckNumber || String(quote.truckId),
      model: truck?.model || 'N/A',
      insuranceType: insuranceTypeLabel,
      premium,
      remarks: quote.remarks,
      approvalDate: new Date().toLocaleDateString('en-IN'),
    });
  };

  return (
    <Card className="border-navy-200 shadow-sm">
      <CardContent className="pt-4">
        <div className="flex items-start justify-between mb-3">
          <div>
            <p className="font-semibold text-navy-800">Quote #{Number(quote.id)}</p>
            <p className="text-navy-500 text-sm">{truck?.truckNumber || `Truck ID: ${quote.truckId}`}</p>
          </div>
          <QuotationStatusBadge status={quote.status} />
        </div>

        <div className="grid grid-cols-2 gap-2 mb-3">
          <div>
            <p className="text-xs text-navy-400 uppercase tracking-wide">Insurance Type</p>
            <p className="text-navy-700 text-sm font-medium">{insuranceTypeLabel}</p>
          </div>
          {quote.status.__kind__ === 'approved' && (
            <div>
              <p className="text-xs text-navy-400 uppercase tracking-wide">Premium Amount</p>
              <p className="text-green-600 text-sm font-bold">
                ₹{Number(quote.status.approved).toLocaleString('en-IN')}
              </p>
            </div>
          )}
          {quote.status.__kind__ === 'rejected' && (
            <div>
              <p className="text-xs text-navy-400 uppercase tracking-wide">Rejection Reason</p>
              <p className="text-red-600 text-sm">{quote.status.rejected}</p>
            </div>
          )}
        </div>

        {quote.remarks && (
          <div className="mb-3">
            <p className="text-xs text-navy-400 uppercase tracking-wide">Remarks</p>
            <p className="text-navy-600 text-sm">{quote.remarks}</p>
          </div>
        )}

        {quote.status.__kind__ === 'approved' && (
          <Button
            size="sm"
            className="w-full bg-gold-500 hover:bg-gold-600 text-navy-900 font-semibold"
            onClick={handleDownloadPDF}
          >
            <Download className="w-4 h-4 mr-2" /> Download Quotation PDF
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

export default function CustomerDashboard() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { data: userProfile, isLoading: profileLoading } = useGetCallerUserProfile();
  const [showQuoteForm, setShowQuoteForm] = useState(false);

  const principal = identity?.getPrincipal() ?? null;
  const { data: trucks, isLoading: trucksLoading } = useGetUserTrucks(principal);
  const { data: quotations, isLoading: quotesLoading } = useGetUserQuotations(
    principal ?? undefined
  );

  if (!identity) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-navy-50">
        <Card className="max-w-md w-full mx-4">
          <CardContent className="pt-6 text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-navy-800 mb-2">Authentication Required</h2>
            <p className="text-navy-500 mb-4">Please log in to access your dashboard.</p>
            <Button
              onClick={() => navigate({ to: '/login' })}
              className="bg-navy-700 hover:bg-navy-800 text-white"
            >
              Go to Login
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-navy-50">
        <Loader2 className="w-8 h-8 animate-spin text-navy-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-navy-50">
      {/* Dashboard Header */}
      <div className="bg-gradient-to-r from-navy-800 to-navy-700 text-white py-8 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-2xl font-bold">Welcome, {userProfile?.name || 'Customer'}</h1>
              <p className="text-navy-300 text-sm mt-1">
                Manage your truck insurance policies and certificates
              </p>
            </div>
            <Button
              onClick={() => setShowQuoteForm(true)}
              className="bg-gold-500 hover:bg-gold-600 text-navy-900 font-semibold"
            >
              <Plus className="w-4 h-4 mr-2" /> Request Insurance Quote
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
            {[
              { label: 'Total Trucks', value: trucks?.length ?? 0, icon: TruckIcon },
              {
                label: 'Active Policies',
                value:
                  trucks?.filter(
                    (t) =>
                      t.insuranceExpiryDate !== BigInt(0) &&
                      Number(t.insuranceExpiryDate) * 1000 > Date.now()
                  ).length ?? 0,
                icon: CheckCircle,
              },
              {
                label: 'Expired Policies',
                value:
                  trucks?.filter(
                    (t) =>
                      t.insuranceExpiryDate !== BigInt(0) &&
                      Number(t.insuranceExpiryDate) * 1000 <= Date.now()
                  ).length ?? 0,
                icon: XCircle,
              },
              { label: 'Quotation Requests', value: quotations?.length ?? 0, icon: FileText },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className="bg-white/10 rounded-lg p-3 text-center">
                <Icon className="w-5 h-5 text-gold-400 mx-auto mb-1" />
                <p className="text-2xl font-bold">{value}</p>
                <p className="text-navy-300 text-xs">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        <Tabs defaultValue="trucks">
          <TabsList className="mb-6 bg-white border border-navy-200">
            <TabsTrigger
              value="trucks"
              className="data-[state=active]:bg-navy-700 data-[state=active]:text-white"
            >
              <TruckIcon className="w-4 h-4 mr-2" /> My Trucks
            </TabsTrigger>
            <TabsTrigger
              value="quotations"
              className="data-[state=active]:bg-navy-700 data-[state=active]:text-white"
            >
              <FileText className="w-4 h-4 mr-2" /> Quotations
            </TabsTrigger>
          </TabsList>

          <TabsContent value="trucks">
            {trucksLoading ? (
              <div className="grid md:grid-cols-2 gap-6">
                {[1, 2].map((i) => (
                  <Skeleton key={i} className="h-64 w-full" />
                ))}
              </div>
            ) : trucks && trucks.length > 0 ? (
              <div className="grid md:grid-cols-2 gap-6">
                {trucks.map((truck) => (
                  <TruckCard key={String(truck.id)} truck={truck} />
                ))}
              </div>
            ) : (
              <Card className="border-navy-200">
                <CardContent className="pt-8 pb-8 text-center">
                  <TruckIcon className="w-12 h-12 text-navy-300 mx-auto mb-4" />
                  <h3 className="text-navy-700 font-semibold text-lg mb-2">No Trucks Assigned</h3>
                  <p className="text-navy-400 text-sm">
                    Your truck details will appear here once assigned by the admin.
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="quotations">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-navy-800 font-semibold text-lg">Insurance Quotation Requests</h2>
              <Button
                size="sm"
                onClick={() => setShowQuoteForm(true)}
                className="bg-gold-500 hover:bg-gold-600 text-navy-900"
              >
                <Plus className="w-4 h-4 mr-1" /> New Request
              </Button>
            </div>
            {quotesLoading ? (
              <div className="grid md:grid-cols-2 gap-4">
                {[1, 2].map((i) => (
                  <Skeleton key={i} className="h-40 w-full" />
                ))}
              </div>
            ) : quotations && quotations.length > 0 ? (
              <div className="grid md:grid-cols-2 gap-4">
                {quotations.map((quote) => (
                  <QuotationCard key={String(quote.id)} quote={quote} trucks={trucks || []} />
                ))}
              </div>
            ) : (
              <Card className="border-navy-200">
                <CardContent className="pt-8 pb-8 text-center">
                  <FileText className="w-12 h-12 text-navy-300 mx-auto mb-4" />
                  <h3 className="text-navy-700 font-semibold text-lg mb-2">No Quotation Requests</h3>
                  <p className="text-navy-400 text-sm mb-4">
                    Request an insurance quotation for your truck to get started.
                  </p>
                  <Button
                    onClick={() => setShowQuoteForm(true)}
                    className="bg-gold-500 hover:bg-gold-600 text-navy-900"
                  >
                    <Plus className="w-4 h-4 mr-2" /> Request Quote
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Quote Request Form Dialog */}
      {showQuoteForm && (
        <QuoteRequestForm trucks={trucks || []} onClose={() => setShowQuoteForm(false)} />
      )}
    </div>
  );
}
