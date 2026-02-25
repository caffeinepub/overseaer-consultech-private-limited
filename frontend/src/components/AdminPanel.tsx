import { useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useIsCallerAdmin } from '../hooks/useIsCallerAdmin';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Users, Truck, FileText, History, ClipboardList, Shield, Loader2 } from 'lucide-react';
import CustomerManagement from './CustomerManagement';
import TruckManagement from './TruckManagement';
import CertificateManagement from './CertificateManagement';
import UploadHistory from './UploadHistory';
import QuotationManagement from './QuotationManagement';

export default function AdminPanel() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { data: isAdmin, isLoading: adminLoading } = useIsCallerAdmin();

  if (!identity) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-navy-50">
        <Card className="max-w-md w-full mx-4">
          <CardContent className="pt-6 text-center">
            <Shield className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-navy-800 mb-2">Authentication Required</h2>
            <p className="text-navy-500 mb-4">Please log in to access the admin panel.</p>
            <Button onClick={() => navigate({ to: '/login' })} className="bg-navy-700 hover:bg-navy-800 text-white">
              Go to Login
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (adminLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-navy-50">
        <Loader2 className="w-8 h-8 animate-spin text-navy-600" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-navy-50">
        <Card className="max-w-md w-full mx-4">
          <CardContent className="pt-6 text-center">
            <Shield className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-navy-800 mb-2">Access Denied</h2>
            <p className="text-navy-500 mb-4">You do not have admin privileges to access this panel.</p>
            <Button onClick={() => navigate({ to: '/dashboard' })} className="bg-navy-700 hover:bg-navy-800 text-white">
              Go to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-navy-50">
      {/* Admin Header */}
      <div className="bg-gradient-to-r from-navy-900 to-navy-800 text-white py-6 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gold-500 rounded-lg flex items-center justify-center">
              <Shield className="w-5 h-5 text-navy-900" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Admin Control Panel</h1>
              <p className="text-navy-300 text-sm">Oversear Consultech Private Limited</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <Tabs defaultValue="customers">
          <TabsList className="mb-6 bg-white border border-navy-200 flex-wrap h-auto gap-1 p-1">
            <TabsTrigger value="customers" className="data-[state=active]:bg-navy-700 data-[state=active]:text-white">
              <Users className="w-4 h-4 mr-2" /> Customers
            </TabsTrigger>
            <TabsTrigger value="trucks" className="data-[state=active]:bg-navy-700 data-[state=active]:text-white">
              <Truck className="w-4 h-4 mr-2" /> Trucks
            </TabsTrigger>
            <TabsTrigger value="certificates" className="data-[state=active]:bg-navy-700 data-[state=active]:text-white">
              <FileText className="w-4 h-4 mr-2" /> Certificates
            </TabsTrigger>
            <TabsTrigger value="history" className="data-[state=active]:bg-navy-700 data-[state=active]:text-white">
              <History className="w-4 h-4 mr-2" /> Upload History
            </TabsTrigger>
            <TabsTrigger value="quotations" className="data-[state=active]:bg-navy-700 data-[state=active]:text-white">
              <ClipboardList className="w-4 h-4 mr-2" /> Quotations
            </TabsTrigger>
          </TabsList>

          <TabsContent value="customers">
            <CustomerManagement />
          </TabsContent>
          <TabsContent value="trucks">
            <TruckManagement />
          </TabsContent>
          <TabsContent value="certificates">
            <CertificateManagement />
          </TabsContent>
          <TabsContent value="history">
            <UploadHistory />
          </TabsContent>
          <TabsContent value="quotations">
            <QuotationManagement />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
