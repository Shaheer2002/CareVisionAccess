"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

export function ViewPatientHistory() {
    const { toast } = useToast();
    const [followUpId, setFollowUpId] = useState("");

    const handleViewFollowUps = () => {
        toast({
            title: "Action Triggered",
            description: "Viewing previous follow-ups.",
        });
    }

    const handleViewReports = () => {
        toast({
            title: "Action Triggered",
            description: "Viewing patient reports.",
        });
    }


  return (
    <Card className="border-none shadow-none">
      <CardHeader className="px-0">
        <CardTitle className="text-xl">View Patient History</CardTitle>
      </CardHeader>
      <CardContent className="px-0">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="followup-id">Optional Follow-up ID to filter</Label>
            <Input id="followup-id" placeholder="Enter Follow-up ID" value={followUpId} onChange={(e) => setFollowUpId(e.target.value)} />
          </div>
          <div className="flex space-x-4">
            <Button variant="outline" onClick={handleViewFollowUps}>View Previous Follow-ups</Button>
            <Button variant="outline" onClick={handleViewReports}>View Patient Reports</Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
