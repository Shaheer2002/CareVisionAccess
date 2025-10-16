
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
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { useFirestore, useUser } from "@/firebase";
import { collection, query, where, getDocs, arrayUnion, DocumentReference, Timestamp } from "firebase/firestore";
import { updateDocumentNonBlocking } from "@/firebase/non-blocking-updates";

const uploadReportSchema = z.object({
  contactNumber: z.string().min(1, "Contact number is required."),
  reportName: z.string().min(1, "Report name is required."),
  reportContent: z.string().min(1, "Report content is required."),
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
      reportContent: "",
    },
  });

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
      
      const reportData = {
        name: data.reportName,
        content: data.reportContent,
        uploadedAt: Timestamp.now(), // Use Firestore Timestamp
        url: null,
      };

      updateDocumentNonBlocking(patientDoc.ref as DocumentReference, {
        reports: arrayUnion(reportData)
      });
      
      toast({
        title: "Report Save Initiated",
        description: `Report for patient ${patientDoc.data().name} is being saved.`,
      });

      form.reset();
    } catch (error) {
      console.error("Error saving report:", error);
      toast({
        variant: "destructive",
        title: "Operation Failed",
        description: "An error occurred while saving the report.",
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
              name="reportContent"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Report Content</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Paste the report text here..."
                      className="min-h-[150px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex justify-start">
              <Button type="submit" className="bg-accent hover:bg-accent/90" disabled={isLoading}>
                {isLoading ? "Saving..." : "Save Report"}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
