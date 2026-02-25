import { useState } from 'react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useActor } from '../hooks/useActor';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { InsuranceType, Truck } from '../backend';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { FileText, Loader2, X } from 'lucide-react';
import { toast } from 'sonner';

interface QuoteRequestFormProps {
  trucks: Truck[];
  onClose: () => void;
}

export default function QuoteRequestForm({ trucks, onClose }: QuoteRequestFormProps) {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  const { identity } = useInternetIdentity();

  const [selectedTruckId, setSelectedTruckId] = useState<string>('');
  const [insuranceType, setInsuranceType] = useState<'new' | 'renewal'>('new');
  const [notes, setNotes] = useState('');

  const submitMutation = useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not available');
      if (!selectedTruckId) throw new Error('Please select a truck');

      const insType: InsuranceType = insuranceType === 'new'
        ? InsuranceType.new_
        : InsuranceType.renewal;

      await actor.submitQuotationRequest(BigInt(selectedTruckId), insType, notes);
    },
    onSuccess: () => {
      const principal = identity?.getPrincipal();
      if (principal) {
        queryClient.invalidateQueries({ queryKey: ['userQuotations', principal.toString()] });
      }
      toast.success('Quotation request submitted successfully! Admin will review it shortly.');
      onClose();
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to submit quotation request. Please try again.');
    },
  });

  const selectedTruck = trucks.find((t) => String(t.id) === selectedTruckId);

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-navy-800">
            <FileText className="w-5 h-5 text-gold-500" />
            Request Insurance Quotation
          </DialogTitle>
          <DialogDescription>
            Fill in the details below to request an insurance quotation from Oversear Consultech.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Truck Selection */}
          <div>
            <Label className="text-navy-700">Select Truck *</Label>
            <Select value={selectedTruckId} onValueChange={setSelectedTruckId}>
              <SelectTrigger className="mt-1 border-navy-300">
                <SelectValue placeholder="Choose a truck..." />
              </SelectTrigger>
              <SelectContent>
                {trucks.length === 0 ? (
                  <SelectItem value="none" disabled>No trucks available</SelectItem>
                ) : (
                  trucks.map((truck) => (
                    <SelectItem key={String(truck.id)} value={String(truck.id)}>
                      {truck.truckNumber} — {truck.model}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          {/* Show truck details if selected */}
          {selectedTruck && (
            <div className="bg-navy-50 rounded-lg p-3 border border-navy-200">
              <p className="text-xs text-navy-500 uppercase tracking-wide mb-2">Selected Truck Details</p>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="text-navy-400">Number:</span>
                  <span className="text-navy-700 ml-1 font-medium">{selectedTruck.truckNumber}</span>
                </div>
                <div>
                  <span className="text-navy-400">Model:</span>
                  <span className="text-navy-700 ml-1 font-medium">{selectedTruck.model}</span>
                </div>
              </div>
            </div>
          )}

          {/* Insurance Type */}
          <div>
            <Label className="text-navy-700">Insurance Type *</Label>
            <Select value={insuranceType} onValueChange={(v) => setInsuranceType(v as 'new' | 'renewal')}>
              <SelectTrigger className="mt-1 border-navy-300">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="new">New Policy</SelectItem>
                <SelectItem value="renewal">Renewal</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Notes */}
          <div>
            <Label className="text-navy-700">Additional Notes</Label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any specific requirements or additional information..."
              className="mt-1 border-navy-300 resize-none"
              rows={3}
            />
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose} disabled={submitMutation.isPending}>
            <X className="w-4 h-4 mr-1" /> Cancel
          </Button>
          <Button
            onClick={() => submitMutation.mutate()}
            disabled={submitMutation.isPending || !selectedTruckId}
            className="bg-gold-500 hover:bg-gold-600 text-navy-900 font-semibold"
          >
            {submitMutation.isPending ? (
              <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Submitting...</>
            ) : (
              <><FileText className="w-4 h-4 mr-2" /> Submit Request</>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
