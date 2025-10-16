
'use client';

import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, Query } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, User, Users, Folder, FileText } from 'lucide-react';

interface Patient {
  id: string;
  name: string;
  age: number;
  gender: string;
  contact: string;
  address: string;
}

export function PatientList() {
  const firestore = useFirestore();

  const patientsQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'patients')) : null),
    [firestore]
  );

  const { data: patients, isLoading } = useCollection<Patient>(patientsQuery as Query<Patient>);

  return (
    <div className="space-y-8">
        <div>
            <h2 className="text-2xl font-bold flex items-center gap-2"><Users className="w-6 h-6" /> Patient Records</h2>
            <p className="text-muted-foreground">Browse and manage patient information and reports.</p>
        </div>

        {isLoading ? (
            <div className="flex justify-center items-center h-40">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        ) : patients && patients.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {patients.map(patient => (
                    <Card key={patient.id} className="shadow-lg hover:shadow-xl transition-shadow cursor-pointer">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-3">
                                <Folder className="w-6 h-6 text-accent" />
                                <span>{patient.name}</span>
                            </CardTitle>
                            <CardDescription>
                                Patient Folder
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3 text-sm">
                            <div>
                                <p className="font-semibold text-muted-foreground">Gender</p>
                                <p>{patient.gender}</p>
                            </div>
                            <div>
                                <p className="font-semibold text-muted-foreground">Age</p>
                                <p>{patient.age}</p>
                            </div>
                             <div>
                                <p className="font-semibold text-muted-foreground">Contact</p>
                                <p>{patient.contact}</p>
                            </div>
                            <div>
                                <p className="font-semibold text-muted-foreground">Address</p>
                                <p>{patient.address}</p>
                            </div>
                            <div className="border-t pt-4 mt-4">
                                <h4 className="font-semibold mb-2 flex items-center gap-2"><FileText className="w-4 h-4" /> Reports</h4>
                                <div className="text-muted-foreground italic">No reports uploaded.</div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        ) : (
            <div className="flex flex-col items-center justify-center h-40 border-2 border-dashed rounded-lg">
                <p className="text-muted-foreground">No patients have been added yet.</p>
                <p className="text-sm text-muted-foreground">Use the 'Add Patient' form to get started.</p>
            </div>
        )}
    </div>
  );
}
