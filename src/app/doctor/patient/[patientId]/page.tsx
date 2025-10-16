'use client';

import { useMemo } from 'react';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, ArrowLeft, FileText, Download, Link as LinkIcon } from 'lucide-react';
import Link from 'next/link';

interface Report {
    name: string;
    uploadedAt: string;
    url: string;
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
              <CardTitle>Uploaded Reports</CardTitle>
              <CardDescription>
                Medical reports uploaded by the management team.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {patient.reports && patient.reports.length > 0 ? (
                <ul className="space-y-3">
                  {patient.reports.map((report, index) => (
                    <li key={index} className="flex items-center justify-between p-3 rounded-lg border bg-card/50">
                      <div className='flex items-center gap-3'>
                        <FileText className="w-5 h-5 text-primary" />
                        <div>
                          <p className="font-medium">{report.name}</p>
                          <p className="text-xs text-muted-foreground">
                            Uploaded on: {new Date(report.uploadedAt).toLocaleDateString()}
                          </p>
                          {report.url && (
                              <div className='flex items-center gap-1.5 text-xs text-muted-foreground mt-1'>
                                <LinkIcon className='w-3 h-3'/>
                                <a href={report.url} target='_blank' rel='noopener noreferrer' className='hover:underline truncate'>{report.url}</a>
                              </div>
                            )}
                        </div>
                      </div>
                      <Button asChild variant="ghost" size="icon" disabled={!report.url}>
                        <a href={report.url} target="_blank" rel="noopener noreferrer">
                          <Download className="w-5 h-5"/>
                        </a>
                      </Button>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="flex items-center justify-center h-40 border-2 border-dashed rounded-lg">
                  <p className="text-muted-foreground">
                    No reports uploaded for this patient yet.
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
