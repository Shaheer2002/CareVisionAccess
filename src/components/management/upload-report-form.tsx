
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { useFirestore, useUser, useStorage } from "@/firebase";
import { collection, query, where, getDocs, doc, Timestamp, arrayUnion, updateDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { Loader2 } from "lucide-react";
import { getReportUploadPath } from "@/app/actions";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_FILE_TYPES = ["application/pdf"];

const uploadReportSchema = z.object({
  contactNumber: z.string().min(1, "Contact number is required."),
  reportName: z.string().min(1, "Report name is required."),
  reportFile: z
    .any()
    .refine((files) => files?.length === 1, "PDF file is required.")
    .refine((files) => files?.[0]?.size <= MAX_FILE_SIZE, `Max file size is 5MB.`)
    .refine(
      (files) => ACCEPTED_FILE_TYPES.includes(files?.[0]?.type),
      "Only .pdf files are accepted."
    ),
});

type UploadReportFormValues = z.infer<typeof uploadReportSchema>;

export function UploadReportForm() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const firestore = useFirestore();
  const storage = useStorage();
  const { user } = useUser();

  const form = useForm<UploadReportFormValues>({
    resolver: zodResolver(uploadReportSchema),
    defaultValues: {
      contactNumber: "",
      reportName: "",
      reportFile: undefined
    },
  });
  
  const onSubmit = async (data: UploadReportFormValues) => {
    if (!firestore || !user || !storage) {
      toast({ variant: "destructive", title: "Error", description: "Could not connect to the database. Please try again later." });
      return;
    }

    setIsLoading(true);
    
    try {
      // 1. Find patient
      const patientsRef = collection(firestore, "patients");
      const q = query(patientsRef, where("contact", "==", data.contactNumber));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        toast({
          variant: "destructive",
          title: "Patient Not Found",
          description: "No patient found with this contact number.",
        });
        setIsLoading(false);
        return;
      }
      
      const patientDoc = querySnapshot.docs[0];
      const patientData = patientDoc.data();
      const file: File = data.reportFile[0];

      // 2. Get a secure upload path from server action
      const storagePath = await getReportUploadPath(patientDoc.id, file.name);
      const storageRef = ref(storage, storagePath);

      // 3. Upload file to Cloud Storage
      const uploadResult = await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(uploadResult.ref);

      // 4. Create new report object with the URL
      const newReport = {
        name: data.reportName,
        uploadedAt: Timestamp.now(),
        url: downloadURL,
        content: null, // No longer storing content in Firestore
      };

      // 5. Update Firestore document with the new report URL
      const docRef = doc(firestore, "patients", patientDoc.id);
      await updateDoc(docRef, {
        reports: arrayUnion(newReport),
      });
      
      toast({
        title: "Report Saved",
        description: `Report for patient ${patientData.name} has been saved.`,
      });

      form.reset();
    } catch (error: any) {
      console.error("Error saving report:", error);
      let description = "An unexpected error occurred. Please try again.";
      if (error?.code?.includes("permission-denied")) {
        description = "You do not have permission to save this report."
      } else if (error.message.includes('object-not-found') || error.code?.includes('storage/object-not-found')) {
        description = "Cloud Storage is not set up correctly. Please enable it in your Firebase project."
      }
      toast({
        variant: "destructive",
        title: "Operation Failed",
        description: description,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Save New Report</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="contactNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Patient Contact Number</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter patient contact number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="reportName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Report Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Blood Test Results" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="reportFile"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Report PDF</FormLabel>
                  <FormControl>
                    <Input
                      type="file"
                      accept="application/pdf"
                      onChange={(e) => field.onChange(e.target.files)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex justify-start">
              <Button type="submit" className="bg-accent hover:bg-accent/90" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save Report"
                )}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
