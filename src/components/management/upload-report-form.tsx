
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
import { UploadCloud } from "lucide-react";
import { useState } from "react";

const uploadReportSchema = z.object({
  contactNumber: z.string().min(1, "Contact number is required."),
  reportFile: z.any().refine((files) => files?.length > 0, "Report file is required."),
});

type UploadReportFormValues = z.infer<typeof uploadReportSchema>;

export function UploadReportForm() {
  const { toast } = useToast();
  const [fileName, setFileName] = useState<string | null>(null);

  const form = useForm<UploadReportFormValues>({
    resolver: zodResolver(uploadReportSchema),
    defaultValues: {
      contactNumber: "",
      reportFile: undefined,
    },
  });

  const onSubmit = (data: UploadReportFormValues) => {
    console.log(data);
    toast({
      title: "Report Uploaded",
      description: `Report for patient with contact ${data.contactNumber} has been successfully uploaded.`,
    });
    form.reset();
    setFileName(null);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      setFileName(files[0].name);
      form.setValue("reportFile", files);
    } else {
      setFileName(null);
      form.setValue("reportFile", undefined);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Upload Reports</CardTitle>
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
              name="reportFile"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Report File</FormLabel>
                  <FormControl>
                    <div className="flex items-center justify-center w-full">
                        <label htmlFor="dropzone-file" className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer bg-card hover:bg-muted">
                            <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                <UploadCloud className="w-8 h-8 mb-4 text-muted-foreground" />
                                {fileName ? (
                                    <p className="font-semibold text-foreground">{fileName}</p>
                                ) : (
                                    <>
                                        <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Choose File</span> or drag and drop</p>
                                        <p className="text-xs text-muted-foreground">PDF, PNG, JPG</p>
                                    </>
                                )}
                            </div>
                            <Input id="dropzone-file" type="file" className="hidden" onChange={handleFileChange} />
                        </label>
                    </div> 
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex justify-start">
              <Button type="submit" className="bg-accent hover:bg-accent/90">
                Upload Reports
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
