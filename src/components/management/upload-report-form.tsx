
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
import { useFirestore, useUser, setDocumentNonBlocking } from "@/firebase";
import { collection, query, where, getDocs, doc, Timestamp, getDoc } from "firebase/firestore";
import { Loader2 } from "lucide-react";
import { errorEmitter } from "@/firebase/error-emitter";
import { FirestorePermissionError } from "@/firebase/errors";

const MAX_FILE_SIZE = 1024 * 1024; // 1MB, Firestore's document limit
const ACCEPTED_FILE_TYPES = ["application/pdf"];

const uploadReportSchema = z.object({
  contactNumber: z.string().min(1, "Contact number is required."),
  reportName: z.string().min(1, "Report name is required."),
  reportFile: z
    .custom<FileList>()
    .refine((files) => files?.length === 1, "PDF file is required.")
    .refine((files) => files?.[0]?.size <= MAX_FILE_SIZE, `Max file size is 1MB.`)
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
  const { user } = useUser();

  const form = useForm<UploadReportFormValues>({
    resolver: zodResolver(uploadReportSchema),
    defaultValues: {
      contactNumber: "",
      reportName: "",
      reportFile: undefined,
    },
  });

  const fileToDataUri = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const onSubmit = async (data: UploadReportFormValues) => {
    if (!firestore) {
      toast({ variant: "destructive", title: "Error", description: "Firestore service not available." });
      return;
    }
    
    if (!user) {
        toast({
          variant: "destructive",
          title: "Authentication Error",
          description: "You must be logged in to save a report.",
        });
        return;
    }

    setIsLoading(true);
    
    try {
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
      
      const file = data.reportFile[0];
      const dataUri = await fileToDataUri(file);

      const newReport = {
        name: data.reportName,
        content: dataUri,
        uploadedAt: Timestamp.now(),
        url: null,
      };

      const updatedReports = [...(patientData.reports || []), newReport];
      
      const docRef = doc(firestore, "patients", patientDoc.id);

      setDocumentNonBlocking(docRef, { reports: updatedReports }, { merge: true });
      
      toast({
        title: "Report Saved",
        description: `Report for patient ${patientData.name} has been saved.`,
      });

      form.reset();
    } catch (error: any) {
      // This catch block is for client-side errors like file reading or finding the patient.
      // Firestore permission errors are handled by the non-blocking update function.
      console.error("Error saving report:", error);
      
      let description = "An unexpected error occurred. Please try again.";
      if (error.message.includes('FileReader')) {
        description = "Could not read the selected file.";
      } else if (error instanceof z.ZodError) {
        description = "The file may be too large or not a valid PDF.";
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
              render={({ field: { onChange, ...fieldProps } }) => (
                <FormItem>
                  <FormLabel>Report PDF</FormLabel>
                  <FormControl>
                    <Input 
                      type="file" 
                      accept="application/pdf"
                      {...fieldProps}
                      onChange={(e) => {
                        onChange(e.target.files);
                      }}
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
