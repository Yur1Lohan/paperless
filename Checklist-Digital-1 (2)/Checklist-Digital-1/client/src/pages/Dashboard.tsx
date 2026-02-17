import { useReports, useCreateReport, useDeleteReport } from "@/hooks/use-reports";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Plus, Search, FileText, Trash2, Truck, Calendar, Clock } from "lucide-react";
import { format } from "date-fns";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";

export default function Dashboard() {
  const { data: reports, isLoading } = useReports();
  const createReport = useCreateReport();
  const deleteReport = useDeleteReport();
  const [location, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");

  const handleCreate = async () => {
    // Create a new blank report with defaults
    try {
      const newReport = await createReport.mutateAsync({
        transporter: "",
        client: "",
        entryDate: format(new Date(), "yyyy-MM-dd"),
        entryTime: format(new Date(), "HH:mm"),
        driverName: "",
        licensePlate: "",
        operationType: "recebimento",
        status: "draft",
        photos: [],
      } as any);
      
      // Navigate to edit page
      setLocation(`/report/${newReport.id}`);
    } catch (e) {
      console.error(e);
    }
  };

  const filteredReports = reports?.filter(r => 
    r.client.toLowerCase().includes(searchTerm.toLowerCase()) || 
    r.transporter.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.licensePlate.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-muted/20 pb-20">
      {/* Hero Header */}
      <div className="bg-primary text-primary-foreground py-12 px-4 sm:px-6 lg:px-8 shadow-xl">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <h1 className="font-heading text-4xl font-bold tracking-tight mb-2">
                CONTROLE LOGÍSTICO
              </h1>
              <p className="text-primary-foreground/80 max-w-xl text-lg">
                Sistema Digital de Verificação de Carga e Descarga
              </p>
            </div>
            <Button 
              size="lg" 
              onClick={handleCreate}
              disabled={createReport.isPending}
              className="bg-secondary text-secondary-foreground hover:bg-secondary/90 font-bold text-lg px-8 py-6 shadow-lg hover:shadow-xl transition-all"
            >
              {createReport.isPending ? "Criando..." : (
                <>
                  <Plus className="mr-2 h-6 w-6" /> NOVA VERIFICAÇÃO
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8">
        {/* Search Bar */}
        <div className="bg-card rounded-xl shadow-lg p-4 mb-8 flex gap-4 items-center border border-border/50">
          <Search className="text-muted-foreground w-5 h-5 ml-2" />
          <Input 
            placeholder="Buscar por cliente, transportadora ou placa..." 
            className="border-none shadow-none text-lg focus-visible:ring-0 bg-transparent p-0 placeholder:text-muted-foreground/50"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-64 bg-card rounded-xl animate-pulse shadow-sm" />
            ))}
          </div>
        ) : filteredReports?.length === 0 ? (
          <div className="text-center py-20 bg-card rounded-3xl border border-dashed border-border">
            <div className="bg-primary/5 p-4 rounded-full w-20 h-20 mx-auto flex items-center justify-center mb-6">
              <Truck className="w-10 h-10 text-primary/40" />
            </div>
            <h3 className="text-2xl font-bold text-primary mb-2">Nenhum registro encontrado</h3>
            <p className="text-muted-foreground mb-8 max-w-md mx-auto">
              Comece criando uma nova verificação de carga ou descarga.
            </p>
            <Button onClick={handleCreate} variant="outline" className="border-primary text-primary hover:bg-primary/5">
              Criar Primeiro Relatório
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredReports?.map((report) => (
              <Card key={report.id} className="group hover:shadow-xl hover:border-primary/20 transition-all duration-300 overflow-hidden">
                <CardHeader className="pb-3 bg-muted/30 border-b border-border/50">
                  <div className="flex justify-between items-start">
                    <Badge variant={report.status === 'completed' ? 'default' : 'secondary'} className="uppercase tracking-wider font-bold">
                      {report.status === 'completed' ? 'Finalizado' : 'Rascunho'}
                    </Badge>
                    <span className="text-xs font-mono text-muted-foreground">#{report.id.toString().padStart(6, '0')}</span>
                  </div>
                  <CardTitle className="text-xl font-heading mt-2 truncate">
                    {report.client || "Cliente não informado"}
                  </CardTitle>
                  <CardDescription className="truncate">
                    {report.transporter || "Transportadora..."}
                  </CardDescription>
                </CardHeader>
                
                <CardContent className="pt-6 space-y-3">
                  <div className="flex items-center text-sm text-muted-foreground">
                    <Truck className="w-4 h-4 mr-2 text-primary/60" />
                    <span className="font-medium text-foreground">{report.licensePlate || "S/ Placa"}</span>
                  </div>
                  <div className="flex items-center text-sm text-muted-foreground">
                    <Calendar className="w-4 h-4 mr-2 text-primary/60" />
                    <span>{report.entryDate}</span>
                  </div>
                  <div className="flex items-center text-sm text-muted-foreground">
                    <Clock className="w-4 h-4 mr-2 text-primary/60" />
                    <span>{report.entryTime}</span>
                  </div>
                  <div className="pt-2">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium uppercase tracking-wide
                      ${report.operationType === 'recebimento' ? 'bg-blue-100 text-blue-700' : 
                        report.operationType === 'expedicao' ? 'bg-amber-100 text-amber-700' : 
                        'bg-red-100 text-red-700'}`}>
                      {report.operationType}
                    </span>
                  </div>
                </CardContent>

                <CardFooter className="pt-2 flex justify-between gap-2">
                  <Link href={`/report/${report.id}`} className="flex-1">
                    <Button className="w-full bg-primary/5 text-primary hover:bg-primary hover:text-white transition-colors">
                      <FileText className="w-4 h-4 mr-2" /> Abrir
                    </Button>
                  </Link>
                  
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive hover:bg-destructive/10">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Excluir relatório?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Esta ação não pode ser desfeita. O relatório #{report.id} será permanentemente removido.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction 
                          onClick={() => deleteReport.mutate(report.id)}
                          className="bg-destructive hover:bg-destructive/90"
                        >
                          Confirmar Exclusão
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
