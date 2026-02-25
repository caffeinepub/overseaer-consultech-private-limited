import { useGetAllCertificates } from '../hooks/useGetAllCertificates';
import { useGetAllTrucks } from '../hooks/useGetAllTrucks';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Skeleton } from './ui/skeleton';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from './ui/table';
import { History, FileText } from 'lucide-react';

export default function UploadHistory() {
  const { data: certificates, isLoading } = useGetAllCertificates();
  const { data: trucks } = useGetAllTrucks();

  const getTruckLabel = (truckId: bigint) => {
    const truck = trucks?.find(t => t.id === truckId);
    return truck ? `${truck.truckNumber} — ${truck.model}` : `Truck #${truckId}`;
  };

  const sorted = certificates
    ? [...certificates].sort((a, b) => Number(b.uploadedAt) - Number(a.uploadedAt))
    : [];

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <History className="h-5 w-5 text-primary" />
          <CardTitle className="text-lg">Upload History</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-2">
            {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-12 w-full" />)}
          </div>
        ) : sorted.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <FileText className="h-10 w-10 mx-auto mb-2 opacity-30" />
            <p>No upload history available.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>#</TableHead>
                  <TableHead>Certificate Name</TableHead>
                  <TableHead>Truck</TableHead>
                  <TableHead className="hidden md:table-cell">Upload Date</TableHead>
                  <TableHead className="hidden lg:table-cell">Time</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sorted.map((cert, idx) => {
                  const uploadDate = new Date(Number(cert.uploadedAt) / 1_000_000);
                  return (
                    <TableRow key={cert.id.toString()}>
                      <TableCell className="text-muted-foreground text-sm">{idx + 1}</TableCell>
                      <TableCell className="font-medium">{cert.certificateName}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {getTruckLabel(cert.truckId)}
                      </TableCell>
                      <TableCell className="hidden md:table-cell text-sm text-muted-foreground">
                        {uploadDate.toLocaleDateString('en-US', {
                          year: 'numeric', month: 'short', day: 'numeric'
                        })}
                      </TableCell>
                      <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">
                        {uploadDate.toLocaleTimeString('en-US', {
                          hour: '2-digit', minute: '2-digit'
                        })}
                      </TableCell>
                      <TableCell>
                        <Badge variant={cert.isActive ? 'default' : 'secondary'} className="text-xs">
                          {cert.isActive ? 'Active' : 'Superseded'}
                        </Badge>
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
  );
}
