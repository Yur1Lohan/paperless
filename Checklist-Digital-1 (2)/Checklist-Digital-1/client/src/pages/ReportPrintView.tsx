import { useParams } from "wouter";
import { useReport } from "@/hooks/use-reports";
import { Button } from "@/components/ui/button";
import { Printer, ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";

export default function ReportPrintView() {
  const { id } = useParams();
  const { data: report, isLoading } = useReport(Number(id));

  if (isLoading) return <div className="p-10 text-center">Carregando visualização de impressão...</div>;
  if (!report) return <div className="p-10 text-center">Relatório não encontrado</div>;

  const handlePrint = () => {
    window.print();
  };

  const CheckBox = ({ checked, label }: { checked?: boolean, label?: string }) => (
    <div className="flex items-center gap-1">
      <div className={`w-4 h-4 border border-black flex items-center justify-center ${checked ? 'bg-black text-white' : 'bg-white'}`}>
        {checked && <span className="text-xs leading-none">✓</span>}
      </div>
      {label && <span className="text-xs ml-1">{label}</span>}
    </div>
  );

  const Field = ({ label, value }: { label: string, value: string | number | null | undefined }) => (
    <div className="flex flex-col border-r border-b border-black/20 p-1 min-h-[40px]">
      <span className="text-[9px] uppercase font-bold text-gray-600">{label}</span>
      <span className="text-sm font-medium leading-tight">{value || '-'}</span>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100 p-0 md:p-8">
      {/* No-print Controls */}
      <div className="no-print fixed top-0 left-0 right-0 bg-white shadow-md p-4 flex justify-between items-center z-50">
        <Link href={`/report/${id}`}>
          <Button variant="outline" size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" /> Voltar para Edição
          </Button>
        </Link>
        <Button onClick={handlePrint} className="bg-blue-800 hover:bg-blue-900">
          <Printer className="w-4 h-4 mr-2" /> Imprimir Relatório
        </Button>
      </div>

      {/* A4 Paper Simulation */}
      <div className="bg-white mx-auto max-w-[210mm] min-h-[297mm] shadow-none md:shadow-2xl print:shadow-none print:w-full p-[10mm] text-black">
        
        {/* Header */}
        <div className="border border-black mb-4">
          <div className="flex border-b border-black">
            <div className="w-1/4 p-2 border-r border-black flex items-center justify-center font-bold text-lg bg-gray-100">
              LOGÍSTICA
            </div>
            <div className="w-2/4 p-2 border-r border-black flex flex-col items-center justify-center">
              <h1 className="font-bold text-xl uppercase">Checklist de Carga e Descarga</h1>
              <span className="text-xs">Registro de Controle Operacional</span>
            </div>
            <div className="w-1/4 p-2 flex flex-col justify-center text-xs">
              <div className="flex justify-between">
                <span>Nº:</span>
                <span className="font-bold text-lg">{report.id.toString().padStart(6, '0')}</span>
              </div>
              <div className="flex justify-between">
                <span>Data:</span>
                <span>{report.entryDate}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Section 1: Transporte */}
        <div className="mb-4">
          <h2 className="text-xs font-bold uppercase bg-gray-200 border border-black border-b-0 p-1">1. Dados do Transporte</h2>
          <div className="border border-black border-r-0 border-b-0 grid grid-cols-4">
            <div className="col-span-2"><Field label="Transportadora" value={report.transporter} /></div>
            <div className="col-span-2"><Field label="Cliente" value={report.client} /></div>
            
            <div className="col-span-1"><Field label="Data Entrada" value={report.entryDate} /></div>
            <div className="col-span-1"><Field label="Hora Entrada" value={report.entryTime} /></div>
            <div className="col-span-1"><Field label="Hora Saída" value={report.exitTime} /></div>
            <div className="col-span-1"><Field label="Placa" value={report.licensePlate} /></div>
            
            <div className="col-span-2"><Field label="Motorista" value={report.driverName} /></div>
            <div className="col-span-1"><Field label="RG / Crachá" value={report.driverBadge} /></div>
            <div className="col-span-1"><Field label="Doca" value={report.dock} /></div>
          </div>
        </div>

        {/* Section 2: Operacional */}
        <div className="mb-4">
          <h2 className="text-xs font-bold uppercase bg-gray-200 border border-black border-b-0 p-1">2. Dados Operacionais</h2>
          <div className="border border-black p-2 flex gap-8 text-xs">
            <div className="flex flex-col gap-1">
              <span className="font-bold mb-1">Operação:</span>
              <CheckBox checked={report.operationType === 'recebimento'} label="Recebimento" />
              <CheckBox checked={report.operationType === 'expedicao'} label="Expedição" />
              <CheckBox checked={report.operationType === 'recusa'} label="Recusa" />
            </div>
            <div className="w-px bg-black h-auto"></div>
            <div className="flex flex-col gap-1">
              <span className="font-bold mb-1">Veículo:</span>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                <CheckBox checked={report.vehicleType === 'truck'} label="Truck" />
                <CheckBox checked={report.vehicleType === 'carreta'} label="Carreta" />
                <CheckBox checked={report.vehicleType === 'toco'} label="Toco" />
                <CheckBox checked={report.vehicleType === 'utilitario'} label="Utilitário" />
              </div>
            </div>
            <div className="w-px bg-black h-auto"></div>
            <div className="flex-1">
              <Field label="Notas Fiscais" value={report.invoiceNumbers} />
            </div>
          </div>
        </div>

        {/* Section 3: Checklist Grid */}
        <div className="mb-4">
          <h2 className="text-xs font-bold uppercase bg-gray-200 border border-black border-b-0 p-1">3. Verificação de Itens</h2>
          
          <table className="w-full border-collapse border border-black text-xs">
            <thead>
              <tr className="bg-gray-100">
                <th className="border border-black p-1 text-left w-2/3">Item Verificado</th>
                <th className="border border-black p-1 w-[10%] text-center">Sim</th>
                <th className="border border-black p-1 w-[10%] text-center">Não</th>
                <th className="border border-black p-1 w-[10%] text-center">N/A</th>
              </tr>
            </thead>
            <tbody>
              {[
                { l: "Veículo calçado na doca?", v: report.checkDockChock },
                { l: "Chave do veículo recolhida?", v: report.checkDockKeys },
                { l: "Baú limpo e sem odores?", v: report.checkContainerClean },
                { l: "Livre de pragas?", v: report.checkPests },
                { l: "Estrutura do baú íntegra (sem furos)?", v: report.checkContainerHoles },
                { l: "Equipamento de refrigeração funcionando?", v: report.checkThermoking },
                { l: "Temperatura conforme especificação?", v: report.checkTempAccordance },
                { l: "Embalagens íntegras?", v: report.checkProductsCondition },
                { l: "Paletes em bom estado?", v: report.checkPalletsCondition },
                { l: "Livre de pragas nos paletes?", v: report.checkPalletsPests },
                { l: "Veículo lacrado ao final?", v: report.checkVehicleSealed },
              ].map((item, idx) => (
                <tr key={idx}>
                  <td className="border border-black p-1 px-2">{item.l}</td>
                  <td className="border border-black p-1 text-center">{item.v === 'sim' ? '●' : ''}</td>
                  <td className="border border-black p-1 text-center">{item.v === 'nao' ? '●' : ''}</td>
                  <td className="border border-black p-1 text-center">{item.v === 'na' ? '●' : ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Section 4: Data Specifics */}
        <div className="mb-4 border border-black p-2 grid grid-cols-4 gap-4 text-xs">
           <div>
             <span className="font-bold block mb-1">Temperatura Inicial:</span>
             <span className="text-lg font-mono">{report.tempInitial ? `${report.tempInitial}°C` : '-'}</span>
           </div>
           <div>
             <span className="font-bold block mb-1">Temperatura Final:</span>
             <span className="text-lg font-mono">{report.tempFinal ? `${report.tempFinal}°C` : '-'}</span>
           </div>
           <div className="col-span-2">
             <span className="font-bold block mb-1">Controle de Paletes:</span>
             <div className="flex gap-4">
               <span>Chep: <b>{report.palletQtyChep}</b></span>
               <span>Fumigado: <b>{report.palletQtyFumigated}</b></span>
               <span>Outros: <b>{report.palletQtyOther}</b></span>
             </div>
           </div>
        </div>

        {/* Section 5: Observações */}
        <div className="mb-4">
          <h2 className="text-xs font-bold uppercase bg-gray-200 border border-black border-b-0 p-1">4. Observações</h2>
          <div className="border border-black p-2 min-h-[60px] text-xs whitespace-pre-wrap">
            {report.generalObservations || "Sem observações."}
          </div>
        </div>

        {/* Section 6: Assinaturas */}
        <div className="mt-8">
           <div className="grid grid-cols-3 gap-4">
             <div className="flex flex-col items-center gap-2">
               {report.sigResponsible ? (
                 <img src={report.sigResponsible} className="h-12 object-contain" alt="Assinatura" />
               ) : <div className="h-12"></div>}
               <div className="border-t border-black w-full text-center pt-1 text-xs">Conferente / Responsável</div>
             </div>
             <div className="flex flex-col items-center gap-2">
               {report.sigDriver ? (
                 <img src={report.sigDriver} className="h-12 object-contain" alt="Assinatura" />
               ) : <div className="h-12"></div>}
               <div className="border-t border-black w-full text-center pt-1 text-xs">Motorista</div>
             </div>
             <div className="flex flex-col items-center gap-2">
               {report.sigSupervisor ? (
                 <img src={report.sigSupervisor} className="h-12 object-contain" alt="Assinatura" />
               ) : <div className="h-12"></div>}
               <div className="border-t border-black w-full text-center pt-1 text-xs">Supervisor / Vigilância</div>
             </div>
           </div>
        </div>

        <div className="mt-8 text-[9px] text-gray-400 text-center no-print-footer">
          Gerado digitalmente em {format(new Date(), "dd/MM/yyyy HH:mm")}
        </div>
      </div>
    </div>
  );
}
