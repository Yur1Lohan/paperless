
import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // GET /api/reports
  app.get(api.reports.list.path, async (req, res) => {
    const reports = await storage.getReports();
    res.json(reports);
  });

  // GET /api/reports/:id
  app.get(api.reports.get.path, async (req, res) => {
    const report = await storage.getReport(Number(req.params.id));
    if (!report) {
      return res.status(404).json({ message: "Report not found" });
    }
    res.json(report);
  });

  // POST /api/reports
  app.post(api.reports.create.path, async (req, res) => {
    try {
      const input = api.reports.create.input.parse(req.body);
      const report = await storage.createReport(input);
      res.status(201).json(report);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join("."),
        });
      } else {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  // PUT /api/reports/:id
  app.put(api.reports.update.path, async (req, res) => {
    try {
      const input = api.reports.update.input.parse(req.body);
      const report = await storage.updateReport(Number(req.params.id), input);
      if (!report) {
        return res.status(404).json({ message: "Report not found" });
      }
      res.json(report);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join("."),
        });
      } else {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  // DELETE /api/reports/:id
  app.delete(api.reports.delete.path, async (req, res) => {
    try {
      await storage.deleteReport(Number(req.params.id));
      res.status(204).send();
    } catch (err) {
      res.status(404).json({ message: "Report not found" });
    }
  });

  return httpServer;
}

// Seed function to create initial data if empty
async function seedDatabase() {
  const existingReports = await storage.getReports();
  if (existingReports.length === 0) {
    console.log("Seeding database with initial reports...");
    
    await storage.createReport({
      transporter: "Transportes Rapidos",
      client: "Cliente Exemplo SA",
      entryDate: new Date().toISOString().split('T')[0],
      entryTime: "08:00",
      driverName: "João da Silva",
      licensePlate: "ABC-1234",
      operationType: "recebimento",
      status: "completed",
      // Add other required fields with defaults or samples as needed for a "complete" look
    } as any);
  }
}

// Call seed (in a real app, might want to trigger this carefully)
setTimeout(seedDatabase, 1000);
