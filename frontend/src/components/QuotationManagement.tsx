import { useState } from 'react';
import { useGetAllQuotations } from '../hooks/useGetAllQuotations';
import { useGetAllTrucks } from '../hooks/useGetAllTrucks';
import { useApproveQuotation } from '../hooks/useApproveQuotation';
import { useRejectQuotation } from '../hooks/useRejectQuotation';
import { InsuranceQuote, QuoteStatus, InsuranceType, Truck } from '../backend';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import {
  CheckCircle,
  XCircle,
  Clock,
  ClipboardList,
  Download,
  Loader2,
  Filter,
} from 'lucide-react';
import { generateQuotationPDF } from '../utils/generateQuotationPDF';

function StatusBadge({ status }: { status: QuoteStatus }) {
  if (status.__kind__ === 'pending') {
    return (
      <Badge className="bg-yellow-100 text-yellow-700 border-yellow-200 text-xs">
        <Clock className="w-3 h-3 mr-1" />Pending
      </Badge>
    );
  }
  if (status.__kind__ === 'approved') {
    return (
      <Badge className="bg-green-100 text-green-700 border-green-200 text-xs">
        <CheckCircle className="w-3 h-3 mr-1" />Approved
      </Badge>
    );
  }
  if (status.__kind__ === 'rejected') {
    return (
      <Badge className="bg-red-100 text-red-700 border-red-200 text-xs">
        <XCircle className="w-3 h-3 mr-1" />Rejected
      </Badge>
    );
  }
  return null;
}

interface ApproveDialogProps {
  quote: InsuranceQuote;
  truck?: Truck;
  onClose: () => void;
}

function ApproveDialog({ quote, truck, onClose }: ApproveDialogProps) {
  const [premium, setPremium] = useState('');
  const [remarks, setRemarks] = useState('');
  const approveMutation = useApproveQuotation();

  const insuranceTypeLabel =
    quote.insuranceType === InsuranceType.new_ ? 'New Policy' : 'Renewal';

  const handleApprove = () => {
    const premiumNum = parseInt(premium, 10);
    if (isNaN(premiumNum) || premiumNum <= 0) return;
    approveMutation.mutate(
      { quoteId: quote.id, premium: BigInt(premiumNum), remarks },
      { onSuccess: onClose }
    );
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-navy-800 flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-500" />
            Approve Quotation #{Number(quote.id)}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="bg-navy-50 rounded-lg p-3 border border-navy-200 text-sm">
            <p>
              <span className="text-navy-400">Truck:</span>{' '}
              <span className="font-medium text-navy-700">
                {truck?.truckNumber || String(quote.truckId)}
              </span>
            </p>
            <p>
              <span className="text-navy-400">Model:</span>{' '}
              <span className="font-medium text-navy-700">{truck?.model || 'N/A'}</span>
            </p>
            <p>
              <span className="text-navy-400">Type:</span>{' '}
              <span className="font-medium text-navy-700">{insuranceTypeLabel}</span>
            </p>
          </div>
          <div>
            <Label className="text-navy-700">Premium Amount (₹) *</Label>
            <Input
              type="number"
              value={premium}
              onChange={(e) => setPremium(e.target.value)}
              placeholder="Enter premium amount"
              className="mt-1 border-navy-300"
              min="1"
            />
          </div>
          <div>
            <Label className="text-navy-700">Remarks</Label>
            <Textarea
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Add any remarks for the customer..."
              className="mt-1 border-navy-300 resize-none"
              rows={3}
            />
          </div>
        </div>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose} disabled={approveMutation.isPending}>
            Cancel
          </Button>
          <Button
            onClick={handleApprove}
            disabled={approveMutation.isPending || !premium || parseInt(premium) <= 0}
            className="bg-green-600 hover:bg-green-700 text-white"
          >
            {approveMutation.isPending ? (
              <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Approving...</>
            ) : (
              <><CheckCircle className="w-4 h-4 mr-2" />Approve</>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface RejectDialogProps {
  quote: InsuranceQuote;
  onClose: () => void;
}

function RejectDialog({ quote, onClose }: RejectDialogProps) {
  const [reason, setReason] = useState('');
  const rejectMutation = useRejectQuotation();

  const handleReject = () => {
    if (!reason.trim()) return;
    rejectMutation.mutate({ quoteId: quote.id, reason }, { onSuccess: onClose });
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-navy-800 flex items-center gap-2">
            <XCircle className="w-5 h-5 text-red-500" />
            Reject Quotation #{Number(quote.id)}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div>
            <Label className="text-navy-700">Rejection Reason *</Label>
            <Textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Provide a reason for rejection..."
              className="mt-1 border-navy-300 resize-none"
              rows={4}
            />
          </div>
        </div>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose} disabled={rejectMutation.isPending}>
            Cancel
          </Button>
          <Button
            onClick={handleReject}
            disabled={rejectMutation.isPending || !reason.trim()}
            className="bg-red-600 hover:bg-red-700 text-white"
          >
            {rejectMutation.isPending ? (
              <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Rejecting...</>
            ) : (
              <><XCircle className="w-4 h-4 mr-2" />Reject</>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function QuotationManagement() {
  const { data: quotations, isLoading: quotesLoading } = useGetAllQuotations();
  const { data: trucks } = useGetAllTrucks();
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [approveQuote, setApproveQuote] = useState<InsuranceQuote | null>(null);
  const [rejectQuote, setRejectQuote] = useState<InsuranceQuote | null>(null);

  const getTruck = (truckId: bigint) => trucks?.find((t) => t.id === truckId);

  const filteredQuotations =
    quotations?.filter((q) => {
      if (statusFilter === 'all') return true;
      return q.status.__kind__ === statusFilter;
    }) || [];

  const handleDownloadPDF = (quote: InsuranceQuote) => {
    const truck = getTruck(quote.truckId);
    const premium = quote.status.__kind__ === 'approved' ? Number(quote.status.approved) : 0;
    const insuranceTypeLabel =
      quote.insuranceType === InsuranceType.new_ ? 'New' : 'Renewal';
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

  const pendingCount = quotations?.filter((q) => q.status.__kind__ === 'pending').length || 0;
  const approvedCount = quotations?.filter((q) => q.status.__kind__ === 'approved').length || 0;
  const rejectedCount = quotations?.filter((q) => q.status.__kind__ === 'rejected').length || 0;

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="border-yellow-200 bg-yellow-50">
          <CardContent className="pt-4 pb-4 text-center">
            <Clock className="w-6 h-6 text-yellow-600 mx-auto mb-1" />
            <p className="text-2xl font-bold text-yellow-700">{pendingCount}</p>
            <p className="text-yellow-600 text-sm">Pending</p>
          </CardContent>
        </Card>
        <Card className="border-green-200 bg-green-50">
          <CardContent className="pt-4 pb-4 text-center">
            <CheckCircle className="w-6 h-6 text-green-600 mx-auto mb-1" />
            <p className="text-2xl font-bold text-green-700">{approvedCount}</p>
            <p className="text-green-600 text-sm">Approved</p>
          </CardContent>
        </Card>
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-4 pb-4 text-center">
            <XCircle className="w-6 h-6 text-red-600 mx-auto mb-1" />
            <p className="text-2xl font-bold text-red-700">{rejectedCount}</p>
            <p className="text-red-600 text-sm">Rejected</p>
          </CardContent>
        </Card>
      </div>

      {/* Table */}
      <Card className="border-navy-200">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <CardTitle className="text-navy-800 flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-gold-500" />
              Quotation Requests
            </CardTitle>
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-navy-400" />
              <Select
                value={statusFilter}
                onValueChange={(v) => setStatusFilter(v as typeof statusFilter)}
              >
                <SelectTrigger className="w-36 border-navy-300 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {quotesLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : filteredQuotations.length === 0 ? (
            <div className="text-center py-8">
              <ClipboardList className="w-10 h-10 text-navy-300 mx-auto mb-3" />
              <p className="text-navy-500">No quotation requests found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-navy-50">
                    <TableHead className="text-navy-600 font-semibold">Quote #</TableHead>
                    <TableHead className="text-navy-600 font-semibold">Truck</TableHead>
                    <TableHead className="text-navy-600 font-semibold">Type</TableHead>
                    <TableHead className="text-navy-600 font-semibold">Status</TableHead>
                    <TableHead className="text-navy-600 font-semibold">Premium</TableHead>
                    <TableHead className="text-navy-600 font-semibold">Remarks</TableHead>
                    <TableHead className="text-navy-600 font-semibold">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredQuotations.map((quote) => {
                    const truck = getTruck(quote.truckId);
                    const insuranceTypeLabel =
                      quote.insuranceType === InsuranceType.new_ ? 'New Policy' : 'Renewal';
                    return (
                      <TableRow key={String(quote.id)} className="hover:bg-navy-50/50">
                        <TableCell className="font-medium text-navy-700">
                          #{Number(quote.id)}
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium text-navy-700 text-sm">
                              {truck?.truckNumber || `ID: ${quote.truckId}`}
                            </p>
                            <p className="text-navy-400 text-xs">{truck?.model || ''}</p>
                          </div>
                        </TableCell>
                        <TableCell className="text-navy-600 text-sm">{insuranceTypeLabel}</TableCell>
                        <TableCell>
                          <StatusBadge status={quote.status} />
                        </TableCell>
                        <TableCell className="text-navy-700 text-sm">
                          {quote.status.__kind__ === 'approved' ? (
                            <span className="text-green-600 font-semibold">
                              ₹{Number(quote.status.approved).toLocaleString('en-IN')}
                            </span>
                          ) : (
                            '—'
                          )}
                        </TableCell>
                        <TableCell className="text-navy-500 text-sm max-w-32 truncate">
                          {quote.status.__kind__ === 'rejected'
                            ? quote.status.rejected
                            : quote.remarks || '—'}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            {quote.status.__kind__ === 'pending' && (
                              <>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-7 px-2 text-green-600 hover:bg-green-50"
                                  onClick={() => setApproveQuote(quote)}
                                >
                                  <CheckCircle className="w-4 h-4" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-7 px-2 text-red-600 hover:bg-red-50"
                                  onClick={() => setRejectQuote(quote)}
                                >
                                  <XCircle className="w-4 h-4" />
                                </Button>
                              </>
                            )}
                            {quote.status.__kind__ === 'approved' && (
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-7 px-2 text-navy-600 hover:bg-navy-50"
                                onClick={() => handleDownloadPDF(quote)}
                              >
                                <Download className="w-4 h-4" />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {approveQuote && (
        <ApproveDialog
          quote={approveQuote}
          truck={getTruck(approveQuote.truckId)}
          onClose={() => setApproveQuote(null)}
        />
      )}

      {rejectQuote && (
        <RejectDialog quote={rejectQuote} onClose={() => setRejectQuote(null)} />
      )}
    </div>
  );
}
