
import { pgTable, text, serial, timestamp, boolean, jsonb, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Enums for dropdowns/radio buttons
export const operationTypeEnum = ["recebimento", "expedicao", "recusa"] as const;
export const vehicleTypeEnum = ["carreta", "utilitario", "toco", "truck"] as const;
export const loadTypeEnum = ["estivada", "paletizada"] as const;
export const compartmentEnum = ["bau", "container"] as const;
export const packagingEnum = ["caixas", "outros"] as const;
export const checkStatusEnum = ["sim", "nao", "na"] as const;

export const reports = pgTable("reports", {
  id: serial("id").primaryKey(),
  
  // 1. Dados de Transporte
  transporter: text("transporter").notNull(),
  client: text("client").notNull(),
  entryDate: text("entry_date").notNull(), // Keep as text for simple date input handling or date
  entryTime: text("entry_time").notNull(),
  exitTime: text("exit_time"),
  driverName: text("driver_name").notNull(),
  driverBadge: text("driver_badge"),
  licensePlate: text("license_plate").notNull(),
  sealNumber: text("seal_number"),

  // 2. Operacional
  operationType: text("operation_type", { enum: operationTypeEnum }).notNull(),
  dock: text("dock"),
  loadId: text("load_id"),

  // 3. Notas Fiscais & Info Carga
  invoiceNumbers: text("invoice_numbers"),
  vehicleType: text("vehicle_type", { enum: vehicleTypeEnum }),
  loadType: text("load_type", { enum: loadTypeEnum }),
  compartment: text("compartment", { enum: compartmentEnum }),
  containerNumber: text("container_number"),
  packaging: text("packaging", { enum: packagingEnum }),
  packagingOther: text("packaging_other"),

  // 4. Verificação (Checklists) - Storing as simple text enum "sim" | "nao" | "na"
  // 1. Recepção de Doca
  checkDockChock: text("check_dock_chock", { enum: checkStatusEnum }),
  checkDockKeys: text("check_dock_keys", { enum: checkStatusEnum }),
  
  // 2. Condições do Baú
  checkContainerClean: text("check_container_clean", { enum: checkStatusEnum }),
  checkContainerDebris: text("check_container_debris", { enum: checkStatusEnum }), // Material rigido
  checkContainerOdor: text("check_container_odor", { enum: checkStatusEnum }),
  checkContainerHoles: text("check_container_holes", { enum: checkStatusEnum }),
  
  // 3. Vestígios de infestação por Pragas
  checkPests: text("check_pests", { enum: checkStatusEnum }),

  // 4. Condições Gerais no Compartimento Refrigerado
  checkThermoking: text("check_thermoking", { enum: checkStatusEnum }),
  checkTempAccordance: text("check_temp_accordance", { enum: checkStatusEnum }),
  tempInitial: text("temp_initial"),

  // 5. Produtos
  checkProductsCondition: text("check_products_condition", { enum: checkStatusEnum }),

  // 6. Pallets
  checkPalletsCondition: text("check_pallets_condition", { enum: checkStatusEnum }),
  checkPalletsPests: text("check_pallets_pests", { enum: checkStatusEnum }),
  
  // Pallets Quantities
  palletQtyChep: integer("pallet_qty_chep").default(0),
  palletQtyFumigated: integer("pallet_qty_fumigated").default(0),
  palletQtyOther: integer("pallet_qty_other").default(0),
  palletTypeOther: text("pallet_type_other"),

  // 7. Liberação da Doca
  tempFinal: text("temp_final"),
  checkChockReturned: text("check_chock_returned", { enum: checkStatusEnum }),
  checkDoorsClosed: text("check_doors_closed", { enum: checkStatusEnum }),
  checkVehicleSealed: text("check_vehicle_sealed", { enum: checkStatusEnum }),
  finalSealNumber: text("final_seal_number"),

  // 5. Assinaturas (Base64 data URLs)
  sigConf1: text("sig_conf_1"), // Veiculo + Temperatura
  sigConf2: text("sig_conf_2"), // Paletes
  sigConf3: text("sig_conf_3"), // Final
  sigResponsible: text("sig_responsible"),
  sigDriver: text("sig_driver"),
  sigSupervisor: text("sig_supervisor"),

  // 6. Observações & Fotos
  generalObservations: text("general_observations"),
  photos: jsonb("photos").$type<string[]>().default([]), // Array of base64 strings

  createdAt: timestamp("created_at").defaultNow(),
  status: text("status").default("draft"), // draft, completed
});

export const insertReportSchema = createInsertSchema(reports).omit({ 
  id: true, 
  createdAt: true 
});

export type Report = typeof reports.$inferSelect;
export type InsertReport = z.infer<typeof insertReportSchema>;

// Helpers for frontend
export const CHECKLIST_OPTIONS = ["sim", "nao", "na"];
