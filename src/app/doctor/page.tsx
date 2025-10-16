'use client';

import { useState, useMemo, useEffect } from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, Query } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from '@/components/ui/table';
import { Loader2, UserSearch } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Brand } from '@/components/auth/brand';

interface Patient {
  id: string;
  name: string;
  age: number;
  gender: string;
  contact: string;
  address: string;
}

export default function DoctorDashboardPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredPatients, setFilteredPatients] = useState<Patient[]>([]);
  const firestore = useFirestore();
  const router = useRouter();

  const patientsCollection = useMemoFirebase(
    () => (firestore ? collection(firestore, 'patients') : null),
    [firestore]
  );

  const { data: allPatients, isLoading } = useCollection<Patient>(
    patientsCollection as Query<Patient>
  );

  useEffect(() => {
    if (allPatients) {
      if (searchQuery.trim() === '') {
        setFilteredPatients(allPatients);
      } else {
        handleSearch();
      }
    }
  }, [allPatients, searchQuery]);

  const handleSearch = () => {
    if (!allPatients) {
      setFilteredPatients([]);
      return;
    }
    const lowercasedQuery = searchQuery.toLowerCase();
    const results = allPatients.filter(
      (patient) =>
        patient.name.toLowerCase().includes(lowercasedQuery) ||
        patient.contact.toLowerCase().includes(lowercasedQuery)
    );
    setFilteredPatients(results);
  };

  const handlePatientClick = (patientId: string) => {
    router.push(`/doctor/patient/${patientId}`);
  };

  const displayPatients = searchQuery.trim() === '' ? allPatients : filteredPatients;

  return (
    <div className="min-h-screen bg-background text-foreground p-8">
      <header className="flex justify-between items-center mb-8">
        <Brand />
        <Button variant="outline" asChild>
          <a href="/">Log Out</a>
        </Button>
      </header>

      <main>
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <UserSearch className="w-6 h-6 text-primary" />
              <span>Patient Search</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2 mb-6">
              <Input
                type="text"
                placeholder="Search by name or contact..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                className="max-w-sm"
              />
              <Button onClick={handleSearch} className="bg-accent hover:bg-accent/90">
                Search Patients
              </Button>
            </div>

            {isLoading ? (
              <div className="flex justify-center items-center h-40">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : (
              <div className="border rounded-md">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Age</TableHead>
                      <TableHead>Gender</TableHead>
                      <TableHead>Contact</TableHead>
                      <TableHead>Address</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(displayPatients ?? []).length > 0 ? (
                      (displayPatients ?? []).map((patient) => (
                        <TableRow
                          key={patient.id}
                          onClick={() => handlePatientClick(patient.id)}
                          className="cursor-pointer"
                        >
                          <TableCell className="font-medium">{patient.name}</TableCell>
                          <TableCell>{patient.age}</TableCell>
                          <TableCell>{patient.gender}</TableCell>
                          <TableCell>{patient.contact}</TableCell>
                          <TableCell>{patient.address}</TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center h-24">
                          No patients found.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
