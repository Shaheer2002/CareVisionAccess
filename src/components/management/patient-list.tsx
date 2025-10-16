
'use client';

import { useState, useMemo, useEffect } from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, Query } from 'firebase/firestore';
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Loader2, Users } from 'lucide-react';

interface Patient {
  id: string;
  name: string;
  age: number;
  gender: string;
  contact: string;
  address: string;
}

export function PatientList() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredPatients, setFilteredPatients] = useState<Patient[]>([]);
  const firestore = useFirestore();

  const patientsQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'patients')) : null),
    [firestore]
  );

  const { data: allPatients, isLoading } = useCollection<Patient>(
    patientsQuery as Query<Patient>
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
    if (!allPatients) return;
    const lowercasedQuery = searchQuery.toLowerCase();
    const results = allPatients.filter(
      (patient) =>
        patient.name.toLowerCase().includes(lowercasedQuery) ||
        patient.contact.toLowerCase().includes(lowercasedQuery)
    );
    setFilteredPatients(results);
  };
  
  const displayPatients = searchQuery.trim() === '' ? allPatients : filteredPatients;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Users className="w-6 h-6" /> Patient Records
        </h2>
        <p className="text-muted-foreground">
          Browse and manage patient information.
        </p>
      </div>

      <div className="flex gap-2">
        <Input
          type="text"
          placeholder="Search by name or contact..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
          className="max-w-sm"
        />
        <Button onClick={handleSearch} className="bg-accent hover:bg-accent/90">Search Patients</Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center h-40">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="border rounded-lg shadow-sm">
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
              {displayPatients && displayPatients.length > 0 ? (
                displayPatients.map((patient) => (
                  <TableRow key={patient.id}>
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
    </div>
  );
}
