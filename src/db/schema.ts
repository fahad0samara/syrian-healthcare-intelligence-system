import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  doublePrecision,
  timestamp,
} from "drizzle-orm/pg-core";

export const governorates = pgTable("governorates", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  nameAr: text("name_ar").notNull(),
  population: integer("population").notNull(),
  idpPopulation: integer("idp_population").notNull().default(0),
  accessConstraint: text("access_constraint").notNull().default("low"),
  lat: doublePrecision("lat").notNull(),
  lng: doublePrecision("lng").notNull(),
});

export const facilities = pgTable("facilities", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  governorateId: integer("governorate_id").notNull(),
  district: text("district").notNull(),
  type: text("type").notNull(), // hospital | phc | field_hospital
  status: text("status").notNull(), // fully_functional | partially_functional | damaged | destroyed | out_of_service
  beds: integer("beds").notNull().default(0),
  doctors: integer("doctors").notNull().default(0),
  nurses: integer("nurses").notNull().default(0),
  electricity: boolean("electricity").notNull().default(true),
  water: boolean("water").notNull().default(true),
  equipmentAdequate: boolean("equipment_adequate").notNull().default(true),
  medicineStockLevel: integer("medicine_stock_level").notNull().default(100), // % of need
  monthlyPatients: integer("monthly_patients").notNull().default(0),
  catchmentPopulation: integer("catchment_population").notNull().default(0),
  ambulances: integer("ambulances").notNull().default(0),
  damageYear: integer("damage_year"),
  svcSurgery: boolean("svc_surgery").notNull().default(false),
  svcMaternity: boolean("svc_maternity").notNull().default(false),
  svcIcu: boolean("svc_icu").notNull().default(false),
  svcDialysis: boolean("svc_dialysis").notNull().default(false),
  svcVaccination: boolean("svc_vaccination").notNull().default(false),
  svcMentalHealth: boolean("svc_mental_health").notNull().default(false),
  lat: doublePrecision("lat").notNull(),
  lng: doublePrecision("lng").notNull(),
  lastAssessed: timestamp("last_assessed").notNull().defaultNow(),
  notes: text("notes").notNull().default(""),
});

export const attacks = pgTable("attacks", {
  id: serial("id").primaryKey(),
  governorateId: integer("governorate_id").notNull(),
  year: integer("year").notNull(),
  incidents: integer("incidents").notNull(),
  healthWorkersKilled: integer("health_workers_killed").notNull(),
  facilitiesHit: integer("facilities_hit").notNull(),
});

export const diseaseBurden = pgTable("disease_burden", {
  id: serial("id").primaryKey(),
  governorateId: integer("governorate_id").notNull(),
  disease: text("disease").notNull(),
  casesPer100k: integer("cases_per_100k").notNull(),
  trend: text("trend").notNull().default("stable"),
});

