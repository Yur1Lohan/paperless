import { useParams, useLocation } from "wouter";
import { useReport, useUpdateReport } from "@/hooks/use-reports";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertReportSchema, operationTypeEnum, vehicleTypeEnum, loadTypeEnum, compartmentEnum, packagingEnum } from "@shared/schema";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Save, Printer, Truck, CheckSquare, Thermometer, Box, FileCheck, Camera } from "lucide-react";
import { SectionHeader } from "@/components/SectionHeader";
import { ChecklistToggle } from "@/components/ChecklistToggle";
import { SignaturePad } from "@/components/SignaturePad";
import { Link } from "wouter";
import { useEffect, useState } from "react";
import { z } from "zod";

// Partial schema for form
const formSchema = insertReportSchema.partial();
type FormValues = z.infer<typeof formSchema>;

export default function ReportForm() {
  const { id } = useParams();
  const reportId = Number(id);
  const [location, setLocation] = useLocation();
  const { data: report, isLoading } = useReport(reportId);
  const updateReport = useUpdateReport();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {},
  });

  // Reset form when data loads
  useEffect(() => {
    if (report) {
      form.reset(report);
    }
  }, [report, form]);

  const onSubmit = async (data: FormValues) => {
    try {
      await updateReport.mutateAsync({ id: reportId, ...data });
    } catch (error) {
      console.error(error);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/20">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-muted-foreground font-medium">Carregando formulário...</p>
        </div>
      </div>
    );
  }

  if (!report) {
    return <div className="p-8 text-center text-destructive">Relatório não encontrado.</div>;
  }

  // Helper for checklist items
  const renderChecklist = (name: keyof FormValues, label: string) => (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <ChecklistToggle
          label={label}
          value={field.value as string}
          onChange={(val) => {
            field.onChange(val);
            // Auto-save on toggle for better UX? Maybe risky. Let's stick to manual save for now.
          }}
        />
      )}
    />
  );

  return (
    <div className="min-h-screen bg-muted/20 pb-24">
      {/* Sticky Header */}
      <div className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border shadow-sm px-4 py-3">
        <div className="max-w-5xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="icon" className="hover:bg-primary/10">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="font-heading text-xl font-bold text-foreground">
                Verificação #{report.id.toString().padStart(6, '0')}
              </h1>
              <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                {report.status === 'draft' ? 'Rascunho' : 'Finalizado'}
              </span>
            </div>
          </div>
          <div className="flex gap-2">
            <Link href={`/report/${reportId}/print`}>
              <Button variant="outline" className="hidden sm:flex">
                <Printer className="w-4 h-4 mr-2" /> Imprimir
              </Button>
            </Link>
            <Button 
              onClick={form.handleSubmit(onSubmit)} 
              disabled={updateReport.isPending}
              className="bg-secondary text-secondary-foreground hover:bg-secondary/90 font-bold"
            >
              {updateReport.isPending ? "Salvando..." : (
                <>
                  <Save className="w-4 h-4 mr-2" /> Salvar
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 mt-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            
            {/* 1. DADOS DE TRANSPORTE */}
            <Card className="shadow-lg border-t-4 border-t-primary">
              <CardContent className="pt-6">
                <SectionHeader title="Dados de Transporte" icon={<Truck className="w-6 h-6" />} />
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <FormField
                    control={form.control}
                    name="transporter"
                    render={({ field }) => (
                      <FormItem className="col-span-1 md:col-span-2">
                        <FormLabel>Transportadora</FormLabel>
                        <FormControl>
                          <Input placeholder="Nome da transportadora" {...field} value={field.value || ''} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                   <FormField
                    control={form.control}
                    name="client"
                    render={({ field }) => (
                      <FormItem className="col-span-1 md:col-span-2 lg:col-span-1">
                        <FormLabel>Cliente</FormLabel>
                        <FormControl>
                          <Input placeholder="Nome do cliente" {...field} value={field.value || ''} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="entryDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Data Entrada</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} value={field.value || ''} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="entryTime"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Hora Entrada</FormLabel>
                        <FormControl>
                          <Input type="time" {...field} value={field.value || ''} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="exitTime"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Hora Saída</FormLabel>
                        <FormControl>
                          <Input type="time" {...field} value={field.value || ''} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="driverName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Motorista</FormLabel>
                        <FormControl>
                          <Input placeholder="Nome completo" {...field} value={field.value || ''} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                   <FormField
                    control={form.control}
                    name="driverBadge"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Crachá / RG</FormLabel>
                        <FormControl>
                          <Input placeholder="Documento" {...field} value={field.value || ''} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                   <FormField
                    control={form.control}
                    name="licensePlate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Placa do Veículo</FormLabel>
                        <FormControl>
                          <Input placeholder="ABC-1234" className="uppercase" {...field} value={field.value || ''} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </CardContent>
            </Card>

            {/* 2. OPERACIONAL & TIPO DE VEÍCULO */}
            <Card className="shadow-lg">
              <CardContent className="pt-6">
                <SectionHeader title="Dados Operacionais" icon={<CheckSquare className="w-6 h-6" />} />
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-6">
                  <FormField
                    control={form.control}
                    name="operationType"
                    render={({ field }) => (
                      <FormItem className="space-y-3">
                        <FormLabel className="text-base font-semibold">Tipo de Operação</FormLabel>
                        <FormControl>
                          <RadioGroup
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            className="flex flex-col space-y-1"
                          >
                            {operationTypeEnum.map((type) => (
                              <FormItem key={type} className="flex items-center space-x-3 space-y-0">
                                <FormControl>
                                  <RadioGroupItem value={type} />
                                </FormControl>
                                <FormLabel className="font-normal capitalize cursor-pointer">
                                  {type}
                                </FormLabel>
                              </FormItem>
                            ))}
                          </RadioGroup>
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="vehicleType"
                    render={({ field }) => (
                      <FormItem className="space-y-3">
                        <FormLabel className="text-base font-semibold">Tipo de Veículo</FormLabel>
                        <FormControl>
                          <RadioGroup
                            onValueChange={field.onChange}
                            defaultValue={field.value as string}
                            className="grid grid-cols-2 gap-2"
                          >
                            {vehicleTypeEnum.map((type) => (
                              <FormItem key={type} className="flex items-center space-x-2 space-y-0 bg-muted/30 p-2 rounded hover:bg-muted/50 transition">
                                <FormControl>
                                  <RadioGroupItem value={type} />
                                </FormControl>
                                <FormLabel className="font-normal capitalize cursor-pointer w-full">
                                  {type}
                                </FormLabel>
                              </FormItem>
                            ))}
                          </RadioGroup>
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>

                <Separator className="my-6" />
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  <FormField
                    control={form.control}
                    name="dock"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Doca</FormLabel>
                        <FormControl>
                          <Input placeholder="Nº Doca" {...field} value={field.value || ''} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="loadId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>ID Carga / Pedido</FormLabel>
                        <FormControl>
                          <Input placeholder="ID" {...field} value={field.value || ''} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="invoiceNumbers"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Notas Fiscais</FormLabel>
                        <FormControl>
                          <Input placeholder="NFs..." {...field} value={field.value || ''} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>
              </CardContent>
            </Card>

            {/* CHECKLISTS */}
            <Card className="shadow-lg">
              <CardContent className="pt-6">
                <SectionHeader title="Checklist de Verificação" icon={<FileCheck className="w-6 h-6" />} />
                
                <div className="space-y-8">
                  {/* Recepção */}
                  <div className="bg-muted/10 p-4 rounded-xl border border-border/50">
                    <h4 className="font-bold text-lg mb-4 text-primary/80">Recepção de Doca</h4>
                    <div className="space-y-2">
                      {renderChecklist("checkDockChock", "O veículo está calçado? (Calço de pneu)")}
                      {renderChecklist("checkDockKeys", "A chave do veículo foi recolhida?")}
                    </div>
                  </div>

                  {/* Baú */}
                  <div className="bg-muted/10 p-4 rounded-xl border border-border/50">
                    <h4 className="font-bold text-lg mb-4 text-primary/80">Condições do Baú / Container</h4>
                    <div className="space-y-2">
                      {renderChecklist("checkContainerClean", "Baú limpo e sem odores estranhos?")}
                      {renderChecklist("checkContainerDebris", "Livre de materiais estranhos (vidros, pregos)?")}
                      {renderChecklist("checkContainerHoles", "Estrutura íntegra (sem furos/infiltração)?")}
                      {renderChecklist("checkPests", "Livre de pragas ou vestígios?")}
                    </div>
                  </div>

                  {/* Temperatura */}
                  <div className="bg-muted/10 p-4 rounded-xl border border-border/50">
                    <div className="flex items-center gap-2 mb-4">
                      <Thermometer className="w-5 h-5 text-secondary" />
                      <h4 className="font-bold text-lg text-primary/80">Controle de Temperatura</h4>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                      <FormField
                        control={form.control}
                        name="tempInitial"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-secondary font-bold">Temperatura Inicial (°C)</FormLabel>
                            <FormControl>
                              <Input type="number" step="0.1" placeholder="00.0" className="text-lg font-mono font-bold" {...field} value={field.value || ''} />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="space-y-2">
                      {renderChecklist("checkThermoking", "Equipamento de refrigeração funcionando?")}
                      {renderChecklist("checkTempAccordance", "Temperatura de acordo com a especificação?")}
                    </div>
                  </div>

                  {/* Produtos & Pallets */}
                  <div className="bg-muted/10 p-4 rounded-xl border border-border/50">
                    <div className="flex items-center gap-2 mb-4">
                      <Box className="w-5 h-5 text-secondary" />
                      <h4 className="font-bold text-lg text-primary/80">Produtos e Paletes</h4>
                    </div>
                    <div className="space-y-2 mb-6">
                      {renderChecklist("checkProductsCondition", "Embalagens dos produtos íntegras?")}
                      {renderChecklist("checkPalletsCondition", "Paletes em bom estado de conservação?")}
                      {renderChecklist("checkPalletsPests", "Paletes livres de pragas?")}
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <FormField
                        control={form.control}
                        name="palletQtyChep"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-xs uppercase">Qtd. Chep (Azul)</FormLabel>
                            <FormControl>
                              <Input type="number" {...field} value={field.value || 0} onChange={e => field.onChange(parseInt(e.target.value) || 0)} />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="palletQtyFumigated"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-xs uppercase">Qtd. Fumigado</FormLabel>
                            <FormControl>
                              <Input type="number" {...field} value={field.value || 0} onChange={e => field.onChange(parseInt(e.target.value) || 0)} />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="palletQtyOther"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-xs uppercase">Qtd. Outros</FormLabel>
                            <FormControl>
                              <Input type="number" {...field} value={field.value || 0} onChange={e => field.onChange(parseInt(e.target.value) || 0)} />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="palletTypeOther"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-xs uppercase">Tipo Outro</FormLabel>
                            <FormControl>
                              <Input placeholder="Descartável..." {...field} value={field.value || ''} />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* LIBERAÇÃO */}
             <Card className="shadow-lg">
              <CardContent className="pt-6">
                <SectionHeader title="Liberação Final" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                  <FormField
                    control={form.control}
                    name="tempFinal"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Temperatura Final (°C)</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.1" placeholder="00.0" {...field} value={field.value || ''} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="finalSealNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Lacre Final</FormLabel>
                        <FormControl>
                          <Input placeholder="Lacre..." {...field} value={field.value || ''} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>
                <div className="space-y-2">
                   {renderChecklist("checkChockReturned", "Calço retirado e chave devolvida?")}
                   {renderChecklist("checkDoorsClosed", "Portas do veículo fechadas corretamente?")}
                   {renderChecklist("checkVehicleSealed", "Veículo lacrado na presença do motorista?")}
                </div>
              </CardContent>
            </Card>

            {/* OBSERVAÇÕES */}
             <Card className="shadow-lg">
              <CardContent className="pt-6">
                <SectionHeader title="Observações" />
                <FormField
                  control={form.control}
                  name="generalObservations"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Textarea 
                          placeholder="Digite aqui qualquer observação relevante sobre a carga, descarga ou recusa..." 
                          className="min-h-[120px]"
                          {...field} 
                          value={field.value || ''} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            {/* ASSINATURAS */}
            <Card className="shadow-lg border-b-4 border-b-primary">
              <CardContent className="pt-6">
                <SectionHeader title="Assinaturas" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <FormField
                    control={form.control}
                    name="sigResponsible"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <SignaturePad 
                            label="Conferente / Responsável" 
                            value={field.value || ''}
                            onChange={field.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="sigDriver"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <SignaturePad 
                            label="Motorista" 
                            value={field.value || ''}
                            onChange={field.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="sigSupervisor"
                    render={({ field }) => (
                      <FormItem className="md:col-span-2">
                        <FormControl>
                          <SignaturePad 
                            label="Supervisor / Vigilância" 
                            value={field.value || ''}
                            onChange={field.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-end gap-4 pb-12">
               <Button 
                type="button" 
                variant="outline" 
                size="lg"
                onClick={() => setLocation('/')}
              >
                Cancelar
              </Button>
              <Button 
                type="submit" 
                size="lg" 
                disabled={updateReport.isPending}
                className="bg-primary text-primary-foreground hover:bg-primary/90 min-w-[200px]"
              >
                {updateReport.isPending ? "Salvando..." : "Salvar e Finalizar"}
              </Button>
            </div>

          </form>
        </Form>
      </div>
    </div>
  );
}
