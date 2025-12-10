import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Download, FileSpreadsheet, Trash2, Clock, CheckCircle2 } from "lucide-react";

const MOCK_EXPORTS = [
  { id: 1, name: "Headphones_Search_Results.xlsx", date: "2024-03-10", items: 124, size: "2.4 MB", status: "completed" },
  { id: 2, name: "Summer_Clothing_Batch.xlsx", date: "2024-03-09", items: 560, size: "8.1 MB", status: "completed" },
  { id: 3, name: "Home_Decor_Analysis.csv", date: "2024-03-08", items: 85, size: "1.2 MB", status: "completed" },
  { id: 4, name: "Smart_Watches_Q1.xlsx", date: "2024-03-08", items: 42, size: "0.8 MB", status: "completed" },
];

export default function Exports() {
  return (
    <Layout>
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Data Exports</h1>
            <p className="text-muted-foreground">Download and manage your previously exported datasets.</p>
          </div>
          <Button variant="outline" className="gap-2">
            <Trash2 className="h-4 w-4" />
            Clear History
          </Button>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Exports</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">24</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Data Size</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">145.2 MB</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Last Export</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">2 hours ago</div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Export History</CardTitle>
            <CardDescription>A list of all your generated export files.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Filename</TableHead>
                  <TableHead>Date Created</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Size</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {MOCK_EXPORTS.map((file) => (
                  <TableRow key={file.id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
                        {file.name}
                      </div>
                    </TableCell>
                    <TableCell className="flex items-center gap-2 text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {file.date}
                    </TableCell>
                    <TableCell>{file.items}</TableCell>
                    <TableCell>{file.size}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
                        <CheckCircle2 className="h-3 w-3 mr-1" />
                        {file.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        <Download className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
