import { useState } from 'react';
import { useGetAllUsers } from '../hooks/useGetAllUsers';
import { useDeleteUser } from '../hooks/useDeleteUser';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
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
import { Trash2, Loader2, Users, Info } from 'lucide-react';
import { Role } from '../backend';
import type { User } from '../backend';
import { Principal } from '@dfinity/principal';

export default function CustomerManagement() {
  const { data: users, isLoading } = useGetAllUsers();
  const deleteUser = useDeleteUser();

  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteUser.mutateAsync(deleteTarget.id as unknown as Principal);
      setDeleteTarget(null);
    } catch {}
  };

  return (
    <Card className="border-navy-200">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-navy-800 flex items-center gap-2">
            <Users className="w-5 h-5 text-gold-500" />
            Customer Management
          </CardTitle>
        </div>
        <div className="flex items-start gap-2 mt-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <Info className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
          <p className="text-blue-700 text-xs">
            Customers register themselves via the portal. Admins can view and remove customer accounts here.
            Assign trucks to customers using the Trucks tab.
          </p>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}
          </div>
        ) : !users || users.length === 0 ? (
          <div className="text-center py-8">
            <Users className="w-10 h-10 text-navy-300 mx-auto mb-3" />
            <p className="text-navy-500">No customers registered yet.</p>
            <p className="text-navy-400 text-sm mt-1">Customers will appear here after they register via the portal.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-navy-50">
                  <TableHead className="text-navy-600 font-semibold">Name</TableHead>
                  <TableHead className="text-navy-600 font-semibold">Email</TableHead>
                  <TableHead className="text-navy-600 font-semibold">Role</TableHead>
                  <TableHead className="text-navy-600 font-semibold hidden lg:table-cell">Principal ID</TableHead>
                  <TableHead className="text-navy-600 font-semibold">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.id.toString()} className="hover:bg-navy-50/50">
                    <TableCell className="font-medium text-navy-700">{user.name}</TableCell>
                    <TableCell className="text-navy-500 text-sm">{user.email}</TableCell>
                    <TableCell>
                      <Badge
                        className={
                          user.role === Role.admin
                            ? 'bg-gold-100 text-gold-700 border-gold-200 text-xs'
                            : 'bg-blue-100 text-blue-700 border-blue-200 text-xs'
                        }
                      >
                        {user.role === Role.admin ? 'Admin' : 'Customer'}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      <span className="font-mono text-xs text-navy-400">
                        {user.id.toString().slice(0, 20)}...
                      </span>
                    </TableCell>
                    <TableCell>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 px-2 text-red-500 hover:bg-red-50"
                        onClick={() => setDeleteTarget(user)}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>

      {/* Delete Confirm */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Customer</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <strong>{deleteTarget?.name}</strong>? This will remove their account and cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {deleteUser.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : null}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
