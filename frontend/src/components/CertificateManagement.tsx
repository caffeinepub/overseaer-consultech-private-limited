import { useState, useRef } from 'react';
import { useGetAllCertificates } from '../hooks/useGetAllCertificates';
import { useGetAllTrucks } from '../hooks/useGetAllTrucks';
import { useUploadCertificate } from '../hooks/useUploadCertificate';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Skeleton } from './ui/skeleton';
import { Alert, AlertDescription } from './ui/alert';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from './ui/table';
import { FileText, Upload, AlertTriangle, Loader2, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';

export default function CertificateManagement() {
  const { data: certificates, isLoading: certsLoading } = useGetAllCertificates();
  const { data: trucks } = useGetAllTrucks();
  const uploadCertificate = useUploadCertificate();

  const [selectedTruckId, setSelectedTruckId] = useState('');
  const [certName, setCertName] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
      toast.error('Only PDF files are accepted');
      e.target.value = '';
      return;
    }
    setSelectedFile(file);
  };

  const handleUpload = async () => {
    if (!selectedTruckId || !certName.trim() || !selectedFile) {
      toast.error('Please fill in all fields and select a PDF file');
      return;
    }
    try {
      const arrayBuffer = await selectedFile.arrayBuffer();
      const fileData = new Uint8Array(arrayBuffer);
      await uploadCertificate.mutateAsync({
        truckId: BigInt(selectedTruckId),
        certificateName: certName.trim(),
        fileData,
      });
      setSelectedTruckId('');
      setCertName('');
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch {}
  };

  const getTruckLabel = (truckId: bigint) => {
    const truck = trucks?.find(t => t.id === truckId);
    return truck ? `${truck.truckNumber} — ${truck.model}` : `Truck #${truckId}`;
  };

  return (
    <div className="space-y-4">
      {/* Upload Form */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Upload className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg">Upload Certificate</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              Uploading a new certificate will automatically deactivate all previous certificates for the selected truck. Only the new certificate will be available for download.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Select Truck</Label>
              <Select value={selectedTruckId} onValueChange={setSelectedTruckId}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a truck..." />
                </SelectTrigger>
                <SelectContent>
                  {trucks?.map(truck => (
                    <SelectItem key={truck.id.toString()} value={truck.id.toString()}>
                      {truck.truckNumber} — {truck.model}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Certificate Name</Label>
              <Input
                placeholder="e.g. Fitness Certificate 2025"
                value={certName}
                onChange={e => setCertName(e.target.value)}
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>PDF File</Label>
              <div className="flex items-center gap-3">
                <Input
                  ref={fileInputRef}
                  type="file"
                  accept="application/pdf"
                  onChange={handleFileChange}
                  className="cursor-pointer"
                />
                {selectedFile && (
                  <div className="flex items-center gap-1 text-sm text-success flex-shrink-0">
                    <CheckCircle2 className="h-4 w-4" />
                    <span className="hidden sm:inline">PDF selected</span>
                  </div>
                )}
              </div>
              <p className="text-xs text-muted-foreground">Only PDF files are accepted (max 10MB)</p>
            </div>
          </div>

          <Button
            onClick={handleUpload}
            disabled={uploadCertificate.isPending || !selectedTruckId || !certName || !selectedFile}
            className="w-full sm:w-auto"
          >
            {uploadCertificate.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4 mr-2" />
                Upload Certificate
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Certificates List */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg">All Certificates</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          {certsLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map(i => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          ) : !certificates || certificates.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <FileText className="h-10 w-10 mx-auto mb-2 opacity-30" />
              <p>No certificates uploaded yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Certificate Name</TableHead>
                    <TableHead>Truck</TableHead>
                    <TableHead className="hidden md:table-cell">Uploaded</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[...certificates]
                    .sort((a, b) => Number(b.uploadedAt) - Number(a.uploadedAt))
                    .map((cert) => (
                      <TableRow key={cert.id.toString()}>
                        <TableCell className="font-medium">{cert.certificateName}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {getTruckLabel(cert.truckId)}
                        </TableCell>
                        <TableCell className="hidden md:table-cell text-sm text-muted-foreground">
                          {new Date(Number(cert.uploadedAt) / 1_000_000).toLocaleDateString('en-US', {
                            year: 'numeric', month: 'short', day: 'numeric'
                          })}
                        </TableCell>
                        <TableCell>
                          <Badge variant={cert.isActive ? 'default' : 'secondary'}>
                            {cert.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
