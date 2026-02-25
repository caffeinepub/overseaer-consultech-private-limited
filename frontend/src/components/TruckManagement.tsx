import { useState } from 'react';
import { useGetAllTrucks } from '../hooks/useGetAllTrucks';
import { useGetAllUsers } from '../hooks/useGetAllUsers';
import { useCreateTruck } from '../hooks/useCreateTruck';
import { useUpdateTruck } from '../hooks/useUpdateTruck';
import { useDeleteTruck } from '../hooks/useDeleteTruck';
import { Truck } from '../backend';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import {
  Plus,
  Pencil,
  Trash2,
  Truck as TruckIcon,
  Loader2,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import { Principal } from '@dfinity/principal';

interface TruckFormData {
  userId: string;
  truckNumber: string;
  model: string;
  registrationDate: string;
  ownerName: string;
  otherDetails: string;
  engineNumber: string;
  chassisNumber: string;
  registrationNumber: string;
  insurancePolicyNumber: string;
  insuranceExpiryDate: string;
}

const emptyForm: TruckFormData = {
  userId: '',
  truckNumber: '',
  model: '',
  registrationDate: '',
  ownerName: '',
  otherDetails: '',
  engineNumber: '',
  chassisNumber: '',
  registrationNumber: '',
  insurancePolicyNumber: '',
  insuranceExpiryDate: '',
};

export default function TruckManagement() {
  const { data: trucks, isLoading: trucksLoading } = useGetAllTrucks();
  const { data: users } = useGetAllUsers();
  const createTruck = useCreateTruck();
  const updateTruck = useUpdateTruck();
  const deleteTruck = useDeleteTruck();

  const [showForm, setShowForm] = useState(false);
  const [editingTruck, setEditingTruck] = useState<Truck | null>(null);
  const [deletingTruck, setDeletingTruck] = useState<Truck | null>(null);
  const [formData, setFormData] = useState<TruckFormData>(emptyForm);

  const setField = (key: keyof TruckFormData, value: string) =>
    setFormData((prev) => ({ ...prev, [key]: value }));

  const openAdd = () => {
    setFormData(emptyForm);
    setEditingTruck(null);
    setShowForm(true);
  };

  const openEdit = (truck: Truck) => {
    setFormData({
      userId: truck.userId.toString(),
      truckNumber: truck.truckNumber,
      model: truck.model,
      registrationDate:
        truck.registrationDate && truck.registrationDate !== BigInt(0)
          ? new Date(Number(truck.registrationDate) * 1000).toISOString().split('T')[0]
          : '',
      ownerName: truck.ownerName,
      otherDetails: truck.otherDetails,
      engineNumber: truck.engineNumber,
      chassisNumber: truck.chassisNumber,
      registrationNumber: truck.registrationNumber,
      insurancePolicyNumber: truck.insurancePolicyNumber,
      insuranceExpiryDate:
        truck.insuranceExpiryDate && truck.insuranceExpiryDate !== BigInt(0)
          ? new Date(Number(truck.insuranceExpiryDate) * 1000).toISOString().split('T')[0]
          : '',
    });
    setEditingTruck(truck);
    setShowForm(true);
  };

  const handleSubmit = () => {
    const regDate = formData.registrationDate
      ? BigInt(Math.floor(new Date(formData.registrationDate).getTime() / 1000))
      : BigInt(0);
    const expiryDate = formData.insuranceExpiryDate
      ? BigInt(Math.floor(new Date(formData.insuranceExpiryDate).getTime() / 1000))
      : BigInt(0);

    if (editingTruck) {
      updateTruck.mutate(
        {
          truckId: editingTruck.id,
          truckNumber: formData.truckNumber,
          model: formData.model,
          registrationDate: regDate,
          ownerName: formData.ownerName,
          otherDetails: formData.otherDetails,
          engineNumber: formData.engineNumber,
          chassisNumber: formData.chassisNumber,
          registrationNumber: formData.registrationNumber,
          insurancePolicyNumber: formData.insurancePolicyNumber,
          insuranceExpiryDate: expiryDate,
        },
        { onSuccess: () => setShowForm(false) }
      );
    } else {
      if (!formData.userId) return;
      createTruck.mutate(
        {
          userId: Principal.fromText(formData.userId),
          truckNumber: formData.truckNumber,
          model: formData.model,
          registrationDate: regDate,
          ownerName: formData.ownerName,
          otherDetails: formData.otherDetails,
          engineNumber: formData.engineNumber,
          chassisNumber: formData.chassisNumber,
          registrationNumber: formData.registrationNumber,
          insurancePolicyNumber: formData.insurancePolicyNumber,
          insuranceExpiryDate: expiryDate,
        },
        { onSuccess: () => setShowForm(false) }
      );
    }
  };

  const handleDelete = () => {
    if (!deletingTruck) return;
    deleteTruck.mutate(deletingTruck.id, { onSuccess: () => setDeletingTruck(null) });
  };

  const isSubmitting = createTruck.isPending || updateTruck.isPending;

  const fields: Array<{ key: keyof TruckFormData; label: string; placeholder: string; type?: string; skipOnEdit?: boolean }> = [
    { key: 'truckNumber', label: 'Truck Number *', placeholder: 'e.g. MH12AB1234' },
    { key: 'model', label: 'Model *', placeholder: 'e.g. Tata Prima 4028.S' },
    { key: 'ownerName', label: 'Owner Name', placeholder: 'Owner full name' },
    { key: 'registrationNumber', label: 'Registration Number', placeholder: 'e.g. MH12AB1234' },
    { key: 'engineNumber', label: 'Engine Number', placeholder: 'Engine number' },
    { key: 'chassisNumber', label: 'Chassis Number', placeholder: 'Chassis number' },
    { key: 'insurancePolicyNumber', label: 'Policy Number', placeholder: 'Insurance policy number' },
    { key: 'registrationDate', label: 'Registration Date', placeholder: '', type: 'date' },
    { key: 'insuranceExpiryDate', label: 'Insurance Expiry Date', placeholder: '', type: 'date' },
    { key: 'otherDetails', label: 'Other Details', placeholder: 'Any additional details' },
  ];

  return (
    <div className="space-y-4">
      <Card className="border-navy-200">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-navy-800 flex items-center gap-2">
              <TruckIcon className="w-5 h-5 text-gold-500" />
              Truck Management
            </CardTitle>
            <Button
              onClick={openAdd}
              className="bg-navy-700 hover:bg-navy-800 text-white"
              size="sm"
            >
              <Plus className="w-4 h-4 mr-1" /> Add Truck
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {trucksLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : !trucks || trucks.length === 0 ? (
            <div className="text-center py-8">
              <TruckIcon className="w-10 h-10 text-navy-300 mx-auto mb-3" />
              <p className="text-navy-500">No trucks registered yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-navy-50">
                    <TableHead className="text-navy-600 font-semibold">Truck No.</TableHead>
                    <TableHead className="text-navy-600 font-semibold">Model</TableHead>
                    <TableHead className="text-navy-600 font-semibold hidden md:table-cell">Reg. No.</TableHead>
                    <TableHead className="text-navy-600 font-semibold hidden md:table-cell">Policy No.</TableHead>
                    <TableHead className="text-navy-600 font-semibold hidden lg:table-cell">Expiry</TableHead>
                    <TableHead className="text-navy-600 font-semibold">Status</TableHead>
                    <TableHead className="text-navy-600 font-semibold">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {trucks.map((truck) => {
                    const now = Date.now();
                    const expiryMs = Number(truck.insuranceExpiryDate) * 1000;
                    const hasExpiry = truck.insuranceExpiryDate !== BigInt(0);
                    const isActive = hasExpiry && expiryMs > now;
                    const expiryDate = hasExpiry
                      ? new Date(expiryMs).toLocaleDateString('en-IN')
                      : 'N/A';
                    return (
                      <TableRow key={String(truck.id)} className="hover:bg-navy-50/50">
                        <TableCell className="font-medium text-navy-700">
                          {truck.truckNumber}
                        </TableCell>
                        <TableCell className="text-navy-600">{truck.model}</TableCell>
                        <TableCell className="text-navy-600 text-sm hidden md:table-cell">
                          {truck.registrationNumber || 'N/A'}
                        </TableCell>
                        <TableCell className="text-navy-600 text-sm hidden md:table-cell">
                          {truck.insurancePolicyNumber || 'N/A'}
                        </TableCell>
                        <TableCell className="text-navy-600 text-sm hidden lg:table-cell">
                          {expiryDate}
                        </TableCell>
                        <TableCell>
                          {hasExpiry ? (
                            <Badge
                              className={
                                isActive
                                  ? 'bg-green-100 text-green-700 border-green-200 text-xs'
                                  : 'bg-red-100 text-red-700 border-red-200 text-xs'
                              }
                            >
                              {isActive ? (
                                <><CheckCircle className="w-3 h-3 mr-1" />Active</>
                              ) : (
                                <><XCircle className="w-3 h-3 mr-1" />Expired</>
                              )}
                            </Badge>
                          ) : (
                            <Badge className="bg-gray-100 text-gray-500 border-gray-200 text-xs">
                              No Policy
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-7 px-2 text-navy-600 hover:bg-navy-100"
                              onClick={() => openEdit(truck)}
                            >
                              <Pencil className="w-3 h-3" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-7 px-2 text-red-500 hover:bg-red-50"
                              onClick={() => setDeletingTruck(truck)}
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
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

      {/* Add/Edit Dialog */}
      <Dialog open={showForm} onOpenChange={(open) => !open && setShowForm(false)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-navy-800">
              {editingTruck ? 'Edit Truck' : 'Add New Truck'}
            </DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-2">
            {!editingTruck && (
              <div className="col-span-2">
                <Label className="text-navy-700">Assign to Customer *</Label>
                <Select
                  value={formData.userId}
                  onValueChange={(v) => setField('userId', v)}
                >
                  <SelectTrigger className="mt-1 border-navy-300">
                    <SelectValue placeholder="Select customer..." />
                  </SelectTrigger>
                  <SelectContent>
                    {users?.map((user) => (
                      <SelectItem key={user.id.toString()} value={user.id.toString()}>
                        {user.name} ({user.email})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            {fields.map(({ key, label, placeholder, type }) => (
              <div key={key} className={key === 'otherDetails' ? 'col-span-2' : ''}>
                <Label className="text-navy-700">{label}</Label>
                <Input
                  type={type || 'text'}
                  value={formData[key]}
                  onChange={(e) => setField(key, e.target.value)}
                  placeholder={placeholder}
                  className="mt-1 border-navy-300"
                />
              </div>
            ))}
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowForm(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting || !formData.truckNumber || !formData.model}
              className="bg-navy-700 hover:bg-navy-800 text-white"
            >
              {isSubmitting ? (
                <><Loader2 className="w-4 h-4 mr-2 animate-spin" />{editingTruck ? 'Saving...' : 'Adding...'}</>
              ) : (
                editingTruck ? 'Save Changes' : 'Add Truck'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <AlertDialog open={!!deletingTruck} onOpenChange={(open) => !open && setDeletingTruck(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Truck</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete truck{' '}
              <strong>{deletingTruck?.truckNumber}</strong>? This will also remove all associated
              certificates and cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {deleteTruck.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin mr-1" />
              ) : null}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
