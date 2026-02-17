import { useRef, useState, useEffect } from "react";
import SignatureCanvas from "react-signature-canvas";
import { Button } from "@/components/ui/button";
import { Eraser, PenLine } from "lucide-react";
import { cn } from "@/lib/utils";

interface SignaturePadProps {
  value?: string;
  onChange: (value: string) => void;
  label: string;
  className?: string;
}

export function SignaturePad({ value, onChange, label, className }: SignaturePadProps) {
  const sigRef = useRef<SignatureCanvas>(null);
  const [isEmpty, setIsEmpty] = useState(!value);

  // Initialize with existing value if present
  useEffect(() => {
    if (value && sigRef.current) {
      sigRef.current.fromDataURL(value);
      setIsEmpty(false);
    }
  }, []); // Only run once on mount/when value is first available

  const clear = () => {
    sigRef.current?.clear();
    setIsEmpty(true);
    onChange("");
  };

  const handleEnd = () => {
    if (sigRef.current) {
      if (sigRef.current.isEmpty()) {
        setIsEmpty(true);
        onChange("");
      } else {
        setIsEmpty(false);
        // Save as base64 png
        onChange(sigRef.current.getTrimmedCanvas().toDataURL("image/png"));
      }
    }
  };

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium uppercase tracking-wide text-muted-foreground flex items-center gap-2">
          <PenLine className="w-4 h-4" /> {label}
        </label>
        <Button 
          type="button" 
          variant="ghost" 
          size="sm" 
          onClick={clear}
          className="h-6 px-2 text-xs text-muted-foreground hover:text-destructive"
        >
          <Eraser className="w-3 h-3 mr-1" /> Limpar
        </Button>
      </div>
      
      <div className="border-2 border-dashed border-input rounded-lg overflow-hidden bg-white hover:border-primary/50 transition-colors">
        <SignatureCanvas
          ref={sigRef}
          penColor="black"
          canvasProps={{
            className: "w-full h-[150px] cursor-crosshair",
          }}
          onEnd={handleEnd}
        />
      </div>
      
      {isEmpty && (
        <p className="text-[10px] text-muted-foreground text-center italic">
          Assine no espaço acima
        </p>
      )}
    </div>
  );
}
