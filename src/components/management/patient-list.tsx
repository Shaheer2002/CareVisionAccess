
'use client';

import { useState, useMemo, useEffect, Fragment } from 'react';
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
import { Loader2, Users, FileText, Download, Link as LinkIcon } from 'lucide-react';
import { Badge } from '../ui/badge';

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

export function PatientList() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredPatients, setFilteredPatients] = useState<Patient[]>([]);
  const [expandedPatientId, setExpandedPatientId] = useState<string | null>(null);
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

  const handleRowClick = (patientId: string) => {
    setExpandedPatientId(expandedPatientId === patientId ? null : patientId);
  };
  
  const displayPatients = searchQuery.trim() === '' ? allPatients : filteredPatients;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Users className="w-6 h-6" /> Patient Records
        </h2>
        <p className="text-muted-foreground">
          Browse and manage patient information. Click on a row to see reports.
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
                <TableHead className="text-center">Reports</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {displayPatients && displayPatients.length > 0 ? (
                displayPatients.map((patient) => (
                  <Fragment key={patient.id}>
                    <TableRow
                      onClick={() => handleRowClick(patient.id)}
                      className="cursor-pointer"
                    >
                      <TableCell className="font-medium">{patient.name}</TableCell>
                      <TableCell>{patient.age}</TableCell>
                      <TableCell>{patient.gender}</TableCell>
                      <TableCell>{patient.contact}</TableCell>
                      <TableCell>{patient.address}</TableCell>
                      <TableCell className="text-center">
                        <Badge variant={patient.reports && patient.reports.length > 0 ? "default" : "secondary"}>
                          {patient.reports?.length || 0}
                        </Badge>
                      </TableCell>
                    </TableRow>
                    {expandedPatientId === patient.id && (
                      <TableRow className="bg-muted/50">
                        <TableCell colSpan={6} className="p-0">
                          <div className="p-4">
                            <h4 className="font-semibold mb-3">Uploaded Reports for {patient.name}</h4>
                            {patient.reports && patient.reports.length > 0 ? (
                               <ul className="space-y-2">
                               {patient.reports.map((report, index) => (
                                 <li key={index} className="flex items-center justify-between p-2 rounded-md border bg-card">
                                   <div className='flex items-center gap-3'>
                                     <FileText className="w-5 h-5 text-primary" />
                                     <div>
                                       <p className="font-medium text-sm">{report.name}</p>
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
                              <p className="text-sm text-muted-foreground text-center p-4">
                                No reports found for this patient.
                              </p>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </Fragment>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center h-24">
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
