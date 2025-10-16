
'use client';

import { useMemo } from 'react';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc, Timestamp } from 'firebase/firestore';
import { useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, ArrowLeft, FileText, Download } from 'lucide-react';
import Link from 'next/link';

interface Report {
    name: string;
    uploadedAt: Timestamp | string;
    content?: string;
    url?: string | null;
}

interface Patient {
  id: string;
  name: string;
  age: number;
  gender: string;
  contact: string;
  address: string;
  reports?: Report[];
}

// Helper to convert timestamp to a readable date
const formatDate = (timestamp: Timestamp | string) => {
    if (timestamp instanceof Timestamp) {
        return timestamp.toDate().toLocaleDateString();
    }
    if (typeof timestamp === 'string') {
        return new Date(timestamp).toLocaleDateString();
    }
    return 'Invalid Date';
};

export default function PatientDetailPage() {
  const { patientId } = useParams();
  const firestore = useFirestore();

  const patientDocRef = useMemoFirebase(
    () => (firestore && patientId ? doc(firestore, 'patients', patientId as string) : null),
    [firestore, patientId]
  );

  const { data: patient, isLoading } = useDoc<Patient>(patientDocRef);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background">
        <p className="text-xl text-muted-foreground mb-4">Patient not found.</p>
        <Button asChild variant="outline">
          <Link href="/doctor">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground p-8">
      <header className="flex justify-start items-center mb-8">
        <Button asChild variant="outline">
          <Link href="/doctor">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Patient Search
          </Link>
        </Button>
      </header>

      <main className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="text-2xl">{patient.name}</CardTitle>
              <CardDescription>Patient Details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div>
                <p className="font-semibold text-muted-foreground">Age</p>
                <p>{patient.age}</p>
              </div>
              <div>
                <p className="font-semibold text-muted-foreground">Gender</p>
                <p>{patient.gender}</p>
              </div>
              <div>
                <p className="font-semibold text-muted-foreground">Contact</p>
                <p>{patient.contact}</p>
              </div>
              <div>
                <p className="font-semibold text-muted-foreground">Address</p>
                <p>{patient.address}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-2">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Saved Reports</CardTitle>
              <CardDescription>
                Medical reports saved for the patient.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {patient.reports && patient.reports.length > 0 ? (
                <div className="space-y-4">
                  {patient.reports.map((report, index) => (
                    <Card key={index}>
                      <CardContent className="p-4">
                         <div className='flex items-start gap-3'>
                           <FileText className="w-5 h-5 text-primary mt-1" />
                           <div className="flex-1">
                             <p className="font-semibold">{report.name}</p>
                             <p className="text-xs text-muted-foreground mb-2">
                               Saved on: {formatDate(report.uploadedAt)}
                             </p>
                             {report.content && (
                                <p className="text-sm whitespace-pre-wrap">{report.content}</p>
                             )}
                             {report.url && (
                                <div className="mt-2">
                                    <Button variant="outline" size="sm" asChild>
                                        <a href={report.url} target="_blank" rel="noopener noreferrer">
                                            <Download className="mr-2 h-4 w-4" />
                                            Download Report
                                        </a>
                                    </Button>
                                    <p className="text-xs text-muted-foreground mt-2 break-all">URL: <a href={report.url} target="_blank" rel="noopener noreferrer" className="underline">{report.url}</a></p>
                                </div>
                             )}
                           </div>
                         </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="flex items-center justify-center h-40 border-2 border-dashed rounded-lg">
                  <p className="text-muted-foreground">
                    No reports saved for this patient yet.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
