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

const addFollowUpSchema = z.object({
  patientId: z.string().min(1, "Patient ID is required."),
  doctorId: z.string().min(1, "Doctor ID is required."),
  notes: z.string().min(1, "Notes are required."),
  recommendations: z.string().min(1, "Recommendations are required."),
  futurePlan: z.string().min(1, "Future plan is required."),
});

type AddFollowUpFormValues = z.infer<typeof addFollowUpSchema>;

export function AddFollowUpForm() {
  const { toast } = useToast();
  const form = useForm<AddFollowUpFormValues>({
    resolver: zodResolver(addFollowUpSchema),
    defaultValues: {
      patientId: "",
      doctorId: "",
      notes: "",
      recommendations: "",
      futurePlan: "",
    },
  });

  const onSubmit = (data: AddFollowUpFormValues) => {
    console.log(data);
    toast({
      title: "Follow-up Added",
      description: `Follow-up for patient ${data.patientId} has been successfully added.`,
    });
    form.reset();
  };

  return (
    <Card className="border-none shadow-none">
      <CardHeader className="px-0">
        <CardTitle className="text-xl">Add New Follow-up</CardTitle>
      </CardHeader>
      <CardContent className="px-0">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="patientId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Patient ID</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter Patient ID" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="doctorId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Doctor ID</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter Doctor ID" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Enter Notes" {...field} rows={5} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="recommendations"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Recommendations</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Enter Recommendations" {...field} rows={5}/>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="futurePlan"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Future Plan</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Enter Future Plan" {...field} rows={5}/>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex justify-start">
              <Button type="submit" className="bg-accent hover:bg-accent/90">
                Add Follow-up
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
