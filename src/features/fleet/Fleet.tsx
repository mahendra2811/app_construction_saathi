import { useFieldFocus } from "@/src/ui/useFieldFocus";
import { queryRefresh } from "@/src/ui/queryRefresh";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import * as Crypto from "expo-crypto";
import { useEffect, useState } from "react";
import { queryRpc } from "@/src/infra/supabase";
import { Button, Copy, Field, Loading, Screen } from "@/src/ui/primitives";
import {
  EmptyState,
  FilterChips,
  Metric,
  Panel,
  RecordRow,
  SectionLink,
} from "@/src/ui/techBuilderViews";
import { useAction } from "@/src/ui/useAction";
import { ViewProof, type ProofKind } from "@/src/ui/ViewProof";
import {
  Amount,
  BusinessDate,
  Choices,
  HistoryPeriod,
  SiteField,
  businessDateError,
  dateError,
  dateToday,
  option,
  type Choice,
  type HistoryRange,
} from "@/src/ui/workflowFields";
import type { Workspace } from "../foundation/choices";
import { moneyAmountError, rupees, toPaise } from "../money/paise";
import {
  VehicleMetadata,
  VehicleTypeFields,
  vehicleValueError,
  type VehicleField,
} from "./VehicleFormFields";
import { FleetReminders, VehicleVault } from "./VehicleVault";

type Vehicle = {
  id: string;
  site_id: string;
  typeId: string;
  name?: string;
  registration: string;
  tracking: "KM" | "HOURS" | "BOTH";
  driver_grant?: string;
  status: string;
  customValues: Record<string, string>;
  documentDates: Record<string, string>;
};
type Issue = {
  id: string;
  vehicle_id: string;
  litres: number;
  ack: string;
  review: string | null;
  cost_paise: string | null;
  business_date: string;
  ack_note?: string;
  voided_at?: string;
};
type OpenFuelBatch = {
  id: string;
  site_id: string;
  site_name: string;
  business_date: string;
  created_at: string;
  litres: number;
  remaining: number;
  price_paise: string | null;
  total_paise: string | null;
};
type Fill = {
  id: string;
  vehicle_id: string;
  litres: number;
  source: string;
  business_date: string;
  amount_paise: string | null;
  review: string | null;
};
type Trip = {
  id: string;
  vehicle_id: string;
  business_date: string;
  from_text: string;
  to_text: string;
  purpose: string | null;
};
type VehicleDay = {
  id: string;
  vehicle_id: string;
  business_date: string;
  start_reading: number;
  end_reading: number | null;
  start_hours?: number;
  end_hours?: number;
  hours_worked?: number | null;
  loads?: number | null;
  note?: string | null;
};
type FleetData = {
  sites: Choice[];
  types: (Choice & { tracking: string; fields?: VehicleField[] })[];
  vehicles: Vehicle[];
  drivers: (Choice & { site_id: string })[];
  days: VehicleDay[];
  issues: Issue[];
  fills: Fill[];
  stock: number | null;
  purchases: {
    id: string;
    business_date: string;
    litres: number;
    remaining: number;
    total_paise: string | null;
    voided_at?: string;
  }[];
  switches: { id: string; vehicle_id: string; driver_grant: string; status: string }[];
  businessDate: string;
  backdateDays: number | null;
};
type Action =
  | "type"
  | "vehicle"
  | "assign"
  | "switch_request"
  | "switch_decision"
  | "morning"
  | "evening"
  | "purchase"
  | "issue"
  | "acknowledge"
  | "fill"
  | "review_issue"
  | "review_fill"
  | "void_issue"
  | "void_purchase";
type Form = { action: Action; id: string; values: Record<string, string> };
const titles: Record<Action, string> = {
  type: "Add vehicle type",
  vehicle: "Add vehicle",
  assign: "Assign driver",
  switch_request: "Request vehicle switch",
  switch_decision: "Vehicle switch decision",
  morning: "Morning meter",
  evening: "Evening meter",
  purchase: "Buy diesel stock",
  issue: "Issue diesel",
  acknowledge: "Acknowledge diesel",
  fill: "Record fuel fill",
  review_issue: "Review diesel issue",
  review_fill: "Review fuel fill",
  void_issue: "Void diesel issue",
  void_purchase: "Void diesel purchase",
};
type Props = {
  account: string;
  workspace: Workspace;
  page: "fleet" | "fuel";
  onBack: () => void;
  shortcut?: {
    view?: "records";
    action?: "purchase" | "issue" | "fill" | "morning" | "evening";
    date?: string;
    vehicle?: string;
  };
};
const decimal = (value?: string) => Boolean(value && /^\d{1,13}(\.\d{1,2})?$/.test(value.trim()));
const fleetDate = (value: string) => {
  const [year, month, day] = value.slice(0, 10).split("-");
  return year && month && day ? `${day}/${month}/${year}` : value;
};

function expectedFuelPaise(litres?: string, price?: string) {
  if (!decimal(litres) || !litres || !price || moneyAmountError(price)) return;
  const [whole, fraction = ""] = litres.trim().split(".");
  const millilitres = BigInt(whole!) * 1000n + BigInt(fraction.padEnd(3, "0"));
  if (millilitres > 0n) return (millilitres * BigInt(toPaise(price)) + 500n) / 1000n;
}

export function Fleet({ account, workspace, page, onBack, shortcut }: Props) {
  const grant = workspace.grant_id;
  const role = workspace.role;
  const cache = useQueryClient();
  const job = useAction();
  const { fieldRef, focusInvalid } = useFieldFocus();
  const [dirty, setDirty] = useState(false);
  const [site, setSite] = useState<string>();
  const [proofRecord, setProofRecord] = useState<{ kind: ProofKind; id: string; title: string }>();
  const [fuelView, setFuelView] = useState<"records" | "fills" | undefined>(shortcut?.view);
  const [range, setRange] = useState<HistoryRange>();
  const [tripRange, setTripRange] = useState<HistoryRange>();
  const [form, setForm] = useState<Form | undefined>(() =>
    shortcut?.action
      ? {
          action: shortcut.action,
          id: Crypto.randomUUID(),
          values: {
            date: shortcut.date ?? dateToday(),
            site: workspace.site_id ?? "",
            vehicle: shortcut.vehicle ?? "",
            ...(shortcut.action === "fill" ? { source: "SITE_STOCK" } : {}),
          },
        }
      : undefined,
  );
  const [checked, setChecked] = useState(false);
  const [tripsOpen, setTripsOpen] = useState(false);
  const [vaultOpen, setVaultOpen] = useState(false);
  const [remindersOpen, setRemindersOpen] = useState(false);
  const [showAllStockBatches, setShowAllStockBatches] = useState(false);
  const [vehicleOpen, setVehicleOpen] = useState<Vehicle>();
  const [vehicleName, setVehicleName] = useState("");
  const [vehicleStatus, setVehicleStatus] = useState("ACTIVE");
  const [registration, setRegistration] = useState("");
  const [typeFields, setTypeFields] = useState<VehicleField[]>([]);
  const [vehicleValues, setVehicleValues] = useState<Record<string, string>>({});
  const [documentDates, setDocumentDates] = useState<Record<string, string>>({});
  const key = ["fleet", account, grant, site, range?.from, range?.to];
  const query = useQuery({
    queryKey: key,
    queryFn: ({ signal }) =>
      queryRpc<FleetData>(
        "fleet_snapshot_period",
        {
          p_grant: grant,
          p_site: site ?? workspace.site_id,
          p_from: range?.from ?? null,
          p_to: range?.to ?? null,
        },
        signal,
      ),
  });
  const openBatchesQuery = useQuery({
    queryKey: ["fuel-open-batches", account, grant, site ?? workspace.site_id],
    enabled: page === "fuel" && !fuelView && role !== "driver",
    queryFn: ({ signal }) =>
      queryRpc<OpenFuelBatch[]>(
        "fuel_open_batches",
        { p_grant: grant, p_site: site ?? workspace.site_id ?? null },
        signal,
      ),
  });
  const trips = useQuery({
    queryKey: ["fleet-trips", account, grant, site, tripRange?.from, tripRange?.to],
    enabled: tripsOpen,
    queryFn: ({ signal }) =>
      queryRpc<Trip[]>(
        "fleet_trips_period",
        {
          p_grant: grant,
          p_site: site ?? workspace.site_id,
          p_from: tripRange?.from ?? null,
          p_to: tripRange?.to ?? null,
        },
        signal,
      ),
  });
  const vehicleDetail = useQuery({
    queryKey: ["vehicle-detail", account, grant, vehicleOpen?.id],
    enabled: Boolean(vehicleOpen),
    queryFn: ({ signal }) =>
      queryRpc<{
        assignments: { id: string; driver: string; assignedAt: string; endedAt: string | null }[];
      }>("vehicle_detail", { p_grant: grant, p_vehicle: vehicleOpen?.id }, signal),
  });
  const vendors = useQuery({
    queryKey: ["fuel-vendors", account, grant, site],
    enabled: form?.action === "fill" && form.values.source === "SHOP_CREDIT",
    queryFn: ({ signal }) =>
      queryRpc<{ vendors: Choice[] }>(
        "money_snapshot",
        { p_grant: grant, p_site: site ?? workspace.site_id },
        signal,
      ),
  });
  const data = query.data;
  useEffect(() => {
    if (!form || form.action !== "purchase" || form.values.site || !data?.sites.length) return;
    const defaultSite =
      workspace.site_id ?? (data.sites.length === 1 ? data.sites[0]?.id : undefined);
    if (defaultSite)
      setForm((current) =>
        current ? { ...current, values: { ...current.values, site: defaultSite } } : current,
      );
  }, [data?.sites, form, workspace.site_id]);
  const operator = ["owner", "site_manager", "supervisor"].includes(role);
  const managesVehicles = role === "owner" || role === "site_manager";
  const reviewer = ["owner", "site_manager", "accountant"].includes(role);
  const ownVehicles = data?.vehicles.filter((item) => item.driver_grant === grant) ?? [];
  const nameOf = (id: string) =>
    data?.vehicles.find((item) => item.id === id)?.registration ?? "Vehicle";
  const driverNameOf = (id?: string) =>
    (id && data?.drivers.find((item) => item.id === id)?.name) || "No driver assigned";
  const vehicleFields = (id?: string) => data?.types.find((type) => type.id === id)?.fields ?? [];
  const invalidMetadata = (fields: VehicleField[]) =>
    fields.some((field) => vehicleValueError(field, vehicleValues[field.key])) ||
    Object.values(documentDates).some((value) => value.trim() && dateError(value.trim()));
  const clean = (values: Record<string, string>) =>
    Object.fromEntries(
      Object.entries(values).flatMap(([key, value]) => (value.trim() ? [[key, value.trim()]] : [])),
    );
  const metadata = (fields: VehicleField[]) => (
    <VehicleMetadata
      fields={fields}
      values={vehicleValues}
      documents={documentDates}
      checked={checked}
      onValue={(key, value) => {
        job.resetFeedback();
        setDirty(true);
        setVehicleValues((previous) => ({ ...previous, [key]: value }));
      }}
      onDate={(key, value) => {
        job.resetFeedback();
        setDirty(true);
        setDocumentDates((previous) => ({ ...previous, [key]: value }));
      }}
    />
  );
  const feedback = (
    <>
      {job.error ? <Copy error>{job.error}</Copy> : null}
      {job.message ? <Copy announce>{job.message}</Copy> : null}
      {job.busy ? <Loading /> : null}
    </>
  );
  function start(action: Action, values: Record<string, string> = {}) {
    setDirty(false);
    job.resetFeedback();
    setChecked(false);
    setTypeFields([]);
    setVehicleValues({});
    setDocumentDates({});
    const date = values.date ?? data?.businessDate ?? dateToday();
    const vehicle = values.vehicle;
    const existingDay =
      action === "evening"
        ? data?.days.find((item) => item.vehicle_id === vehicle && item.business_date === date)
        : undefined;
    setForm({
      action,
      id: Crypto.randomUUID(),
      values: {
        date,
        site:
          workspace.site_id ?? site ?? (data?.sites.length === 1 ? (data.sites[0]?.id ?? "") : ""),
        ...(existingDay?.hours_worked != null
          ? { hoursWorked: String(existingDay.hours_worked) }
          : {}),
        ...(existingDay?.loads != null ? { loads: String(existingDay.loads) } : {}),
        ...(existingDay?.note ? { note: existingDay.note } : {}),
        ...values,
      },
    });
  }

  if (!data)
    return (
      <Screen
        title={page === "fleet" ? "Fleet" : "Diesel and fuel"}
        onBack={onBack}
        refresh={queryRefresh(query)}
      >
        {query.error ? (
          <Copy error>{query.error.message}</Copy>
        ) : query.isPaused ? (
          <Copy>Reconnect to load fleet and fuel records.</Copy>
        ) : (
          <Loading label="Loading fleet records" skeleton />
        )}
        <Button title="Back" variant="secondary" onPress={onBack} />
      </Screen>
    );

  if (vaultOpen && vehicleOpen && managesVehicles)
    return (
      <VehicleVault
        account={account}
        grant={grant}
        vehicle={vehicleOpen.id}
        registration={vehicleOpen.registration}
        onBack={() => setVaultOpen(false)}
      />
    );
  if (remindersOpen && managesVehicles)
    return (
      <FleetReminders
        account={account}
        grant={grant}
        site={site ?? workspace.site_id}
        onBack={() => setRemindersOpen(false)}
      />
    );

  if (vehicleOpen)
    return (
      <Screen
        title={vehicleOpen.registration}
        parent="Fleet"
        onBack={() => {
          if (!job.busy) setVehicleOpen(undefined);
        }}
      >
        <Panel category="fleet">
          <RecordRow
            title={vehicleOpen.registration}
            subtitle={[vehicleOpen.name, `${vehicleOpen.tracking} meter`]
              .filter(Boolean)
              .join(" · ")}
            status={vehicleOpen.status}
            category="fleet"
          />
          <Copy>Driver: {driverNameOf(vehicleOpen.driver_grant)}</Copy>
          {managesVehicles ? (
            <Button
              title={vehicleOpen.driver_grant ? "Change driver" : "Assign driver"}
              variant="secondary"
              onPress={() => {
                const selectedVehicle = vehicleOpen;
                setVehicleOpen(undefined);
                start("assign", { vehicle: selectedVehicle.id });
              }}
            />
          ) : null}
        </Panel>
        {managesVehicles ? (
          <>
            <SectionLink
              title="Documents and reminders"
              category="fleet"
              icon="file-text"
              onPress={() => setVaultOpen(true)}
            />
            <Panel title="Vehicle details">
              <Field
                label="Registration"
                value={registration}
                error={
                  checked && (!registration.trim() || registration.trim().length > 40)
                    ? "Enter a registration of up to 40 characters."
                    : undefined
                }
                onChangeText={(value) => {
                  job.resetFeedback();
                  setRegistration(value);
                }}
              />
              <Field
                label="Vehicle name (optional)"
                value={vehicleName}
                error={
                  checked && vehicleName.trim().length > 100
                    ? "Keep the vehicle name to 100 characters."
                    : undefined
                }
                onChangeText={(value) => {
                  job.resetFeedback();
                  setVehicleName(value);
                }}
              />
              <Choices
                title="Status"
                items={[
                  option("ACTIVE", "Active"),
                  option("MAINTENANCE", "Maintenance"),
                  option("INACTIVE", "Inactive"),
                ]}
                value={vehicleStatus}
                onChange={(value) => {
                  job.resetFeedback();
                  setVehicleStatus(value);
                }}
              />
              {metadata(vehicleFields(vehicleOpen.typeId))}
              <Button
                title="Save vehicle details"
                disabled={job.busy}
                onPress={() => {
                  setChecked(true);
                  if (
                    vehicleName.trim().length > 100 ||
                    !registration.trim() ||
                    registration.trim().length > 40 ||
                    invalidMetadata(vehicleFields(vehicleOpen.typeId))
                  )
                    return;
                  job.run(async () => {
                    await queryRpc("update_vehicle_form", {
                      p_grant: grant,
                      p_vehicle: vehicleOpen.id,
                      p_data: {
                        registration,
                        name: vehicleName.trim(),
                        status: vehicleStatus,
                        customValues: clean(vehicleValues),
                        documentDates: clean(documentDates),
                      },
                    });
                    setVehicleOpen(undefined);
                    await cache.invalidateQueries({ queryKey: ["fleet", account] });
                    return "Saved.";
                  });
                }}
              />
            </Panel>
          </>
        ) : null}
        <Panel title="Driver assignment history">
          {vehicleDetail.isPending ? <Loading /> : null}
          {vehicleDetail.error ? <Copy error>{vehicleDetail.error.message}</Copy> : null}
          {vehicleDetail.data?.assignments.length === 0 ? (
            <EmptyState category="fleet" title="No previous assignments" />
          ) : null}
          {vehicleDetail.data?.assignments.map((item) => (
            <RecordRow
              key={item.id}
              title={item.driver}
              subtitle={
                item.endedAt
                  ? `${fleetDate(item.assignedAt)} – ${fleetDate(item.endedAt)}`
                  : `Since ${fleetDate(item.assignedAt)}`
              }
              status={item.endedAt ? "Previous" : "Current"}
              category="fleet"
            />
          ))}
        </Panel>
        {feedback}
      </Screen>
    );

  if (tripsOpen)
    return (
      <Screen
        title="Trip history"
        parent="Fleet"
        refresh={queryRefresh(trips)}
        onBack={() => setTripsOpen(false)}
      >
        <HistoryPeriod range={tripRange} onChange={setTripRange} today={data.businessDate} />
        {trips.isPending ? <Loading /> : null}
        {trips.error ? <Copy error>{trips.error.message}</Copy> : null}
        {trips.data?.length === 0 ? (
          <EmptyState category="fleet" title="No trips in this period" />
        ) : null}
        {trips.error ? (
          <Button
            title="Retry trip history"
            variant="secondary"
            onPress={() => void trips.refetch()}
          />
        ) : null}
        {trips.data?.map((item) => (
          <Panel key={item.id} title={`${item.from_text} → ${item.to_text}`} category="fleet">
            <Copy>
              {fleetDate(item.business_date)} · Vehicle: {nameOf(item.vehicle_id)}
            </Copy>
            {item.purpose ? <Copy>Purpose: {item.purpose}</Copy> : null}
          </Panel>
        ))}
      </Screen>
    );

  if (proofRecord)
    return (
      <Screen
        title={proofRecord.title}
        parent="Diesel and fuel"
        onBack={() => setProofRecord(undefined)}
      >
        <Panel title="Record evidence" category="fuel">
          <ViewProof
            key={proofRecord.id}
            grant={grant}
            kind={proofRecord.kind}
            record={proofRecord.id}
          />
        </Panel>
      </Screen>
    );

  if (form) {
    const { action, id, values } = form;
    const set = (key: string, value: string) => {
      setDirty(true);
      job.resetFeedback();
      const next = { ...values, [key]: value };
      if (key === "vehicle") {
        delete next.driver;
        delete next.reading;
        delete next.hours;
      }
      if (action === "evening" && (key === "vehicle" || key === "date")) {
        delete next.hoursWorked;
        delete next.loads;
        delete next.note;
        const day = data.days.find(
          (item) => item.vehicle_id === next.vehicle && item.business_date === next.date,
        );
        if (day?.hours_worked != null) next.hoursWorked = String(day.hours_worked);
        if (day?.loads != null) next.loads = String(day.loads);
        if (day?.note) next.note = day.note;
      }
      if (key === "type") setVehicleValues({});
      if (key === "site" || (key === "status" && value !== "ACTIVE")) delete next.driver;
      if (key === "source") {
        delete next.vendor;
        if (value === "SITE_STOCK") delete next.total;
      }
      if (action === "purchase" && (key === "litres" || key === "price")) {
        const expected = expectedFuelPaise(next.litres, next.price);
        next.total =
          expected === undefined
            ? ""
            : `${expected / 100n}.${String(expected % 100n).padStart(2, "0")}`;
      }
      setForm({ action, id, values: next });
    };
    const stockPurchase = action === "purchase";
    const meter = ["morning", "evening", "issue", "acknowledge", "fill"].includes(action);
    const vehicle = data.vehicles.find((item) => item.id === values.vehicle);
    const vehicleDay =
      action === "evening"
        ? data.days.find(
            (item) => item.vehicle_id === values.vehicle && item.business_date === values.date,
          )
        : undefined;
    const vehiclePicker = [
      "assign",
      "switch_request",
      "morning",
      "evening",
      "issue",
      "fill",
    ].includes(action);
    const candidates = (
      role === "driver" && action !== "switch_request" ? ownVehicles : data.vehicles
    ).filter((item) => item.status === "ACTIVE");
    const eligibleDrivers = vehicle
      ? data.drivers.filter((item) => item.site_id === vehicle.site_id)
      : [];
    const review = action === "review_issue" || action === "review_fill";
    const voiding = action === "void_issue" || action === "void_purchase";
    const fieldsForVehicle = vehicleFields(values.type);
    const normalizedTypeFields = typeFields.map((field) => ({
      ...field,
      label: field.label.trim(),
      options:
        field.type === "select"
          ? [...new Set(field.options?.map((value) => value.trim()).filter(Boolean))]
          : undefined,
    }));
    const badTypeFields = normalizedTypeFields.some(
      (field) =>
        !field.label ||
        (field.type === "select" &&
          (!field.options?.length ||
            field.options.length > 20 ||
            field.options.some((value) => value.length > 60))),
    );
    const requireReading =
      meter && Boolean(vehicle) && (action !== "issue" || Boolean(values.reading || values.hours));
    const requireHours = requireReading && vehicle?.tracking === "BOTH";
    const hasDate = ["purchase", "issue", "fill"].includes(action);
    const window = action === "fill" && role === "driver" ? 0 : data.backdateDays;
    const hasLitres = ["purchase", "issue", "fill"].includes(action);
    const requiresTotal =
      stockPurchase ||
      (action === "fill" && Boolean(values.source) && values.source !== "SITE_STOCK");
    const availableStock =
      action === "issue" && vehicle && (site ?? workspace.site_id) === vehicle.site_id
        ? data.stock
        : null;
    const expected = stockPurchase ? expectedFuelPaise(values.litres, values.price) : undefined;
    const entered =
      requiresTotal && !moneyAmountError(values.total) ? BigInt(toPaise(values.total!)) : undefined;
    const difference =
      expected !== undefined && entered !== undefined
        ? entered > expected
          ? entered - expected
          : expected - entered
        : 0n;
    const tolerance = expected === undefined ? 100n : (expected + 100n) / 200n;
    const errors: Record<string, string | undefined> = {
      name:
        action === "type" && (!values.name?.trim() || values.name.trim().length > 100)
          ? "Enter a type name of up to 100 characters."
          : undefined,
      vehicleName:
        action === "vehicle" && (values.name?.trim().length ?? 0) > 100
          ? "Keep the vehicle name to 100 characters."
          : undefined,
      fields:
        action === "type" && badTypeFields
          ? "Check each field label and use up to 20 choices per list."
          : undefined,
      registration:
        action === "vehicle" &&
        (!values.registration?.trim() || values.registration.trim().length > 40)
          ? "Enter a registration of up to 40 characters."
          : undefined,
      tracking:
        action === "type" && !values.tracking ? "Choose the vehicle’s meter type." : undefined,
      type: action === "vehicle" && !values.type ? "Choose a vehicle type." : undefined,
      site: (action === "vehicle" || stockPurchase) && !values.site ? "Choose a site." : undefined,
      vehicle:
        vehiclePicker && !candidates.some((item) => item.id === values.vehicle)
          ? "Choose an available vehicle."
          : undefined,
      driver:
        action === "assign" &&
        !data.drivers.some((item) => item.id === values.driver && item.site_id === vehicle?.site_id)
          ? "Choose an eligible driver for this site."
          : undefined,
      date: hasDate
        ? businessDateError(values.date, role, { today: data.businessDate, window })
        : undefined,
      litres:
        hasLitres && (!decimal(values.litres) || Number(values.litres) <= 0)
          ? "Enter litres greater than zero, with up to two decimals."
          : availableStock !== null && Number(values.litres) > availableStock
            ? `Only ${availableStock} litres were available at the last refresh.`
            : undefined,
      price: stockPurchase ? moneyAmountError(values.price) : undefined,
      total: requiresTotal
        ? (moneyAmountError(values.total) ??
          (difference > (tolerance > 100n ? tolerance : 100n)
            ? "The total must match litres multiplied by the price per litre."
            : undefined))
        : undefined,
      reading:
        requireReading && !decimal(values.reading)
          ? "Enter a non-negative meter reading with up to two decimals."
          : action === "evening" && vehicleDay && Number(values.reading) < vehicleDay.start_reading
            ? "End reading cannot be below the start reading."
            : undefined,
      hours:
        requireHours && !decimal(values.hours)
          ? "Enter the hour meter reading with up to two decimals."
          : action === "evening" &&
              vehicleDay &&
              vehicleDay.start_hours != null &&
              Number(values.hours) < vehicleDay.start_hours
            ? "End hour reading cannot be below the start reading."
            : undefined,
      loads:
        action === "evening" &&
        values.loads?.trim() &&
        (!/^\d{1,10}$/.test(values.loads.trim()) || Number(values.loads) > 2_147_483_647)
          ? "Enter a whole number of loads."
          : undefined,
      hoursWorked:
        action === "evening" &&
        values.hoursWorked?.trim() &&
        (!Number.isFinite(Number(values.hoursWorked)) || Number(values.hoursWorked) < 0)
          ? "Enter non-negative hours worked."
          : undefined,
      source: action === "fill" && !values.source ? "Choose a payment source." : undefined,
      vendor:
        action === "fill" &&
        values.source === "SHOP_CREDIT" &&
        !vendors.data?.vendors.some((item) => item.id === values.vendor)
          ? "Choose an available vendor."
          : undefined,
      decision:
        (review || action === "switch_decision" || action === "acknowledge") && !values.decision
          ? "Choose an outcome."
          : undefined,
      note:
        (voiding || values.decision === "FLAGGED") && !values.note?.trim()
          ? "Enter a reason."
          : (values.note?.trim().length ?? 0) > 2000
            ? "Keep notes to 2,000 characters."
            : undefined,
    };
    const field = (key: string, label: string) => (
      <Field
        ref={fieldRef(key)}
        label={label}
        value={values[key] ?? ""}
        error={checked ? errors[key] : undefined}
        onChangeText={(value) => set(key, value)}
      />
    );
    const amount = (key: string, label: string) => (
      <Amount
        inputRef={fieldRef(key)}
        title={label}
        value={values[key] ?? ""}
        error={checked ? errors[key] : undefined}
        onChange={(value) => set(key, value)}
      />
    );
    const pick = (key: string, title: string, items: Choice[]) => (
      <Choices
        title={title}
        items={items}
        value={values[key]}
        error={checked ? errors[key] : undefined}
        onChange={(value) => set(key, value)}
      />
    );
    const saveAction = (
      <Button
        title={job.busy ? "Saving…" : voiding ? "Confirm void" : "Save"}
        variant={voiding ? "danger" : "primary"}
        busy={job.busy}
        onPress={() => {
          setChecked(true);
          if (
            Object.values(errors).some(Boolean) ||
            (action === "vehicle" && invalidMetadata(fieldsForVehicle))
          ) {
            focusInvalid(errors);
            return;
          }
          job.run(async () => {
            const { price, total, ...rest } = values;
            const payload: Record<string, unknown> = clean(rest);
            if (action === "type") payload.fields = normalizedTypeFields;
            if (action === "vehicle") {
              payload.customValues = clean(vehicleValues);
              payload.documentDates = clean(documentDates);
            }
            if (price) payload.pricePaise = toPaise(price);
            if (total) payload.amountPaise = toPaise(total);
            if (voiding)
              await queryRpc("void_fuel", {
                p_grant: grant,
                p_kind: action === "void_issue" ? "issue" : "purchase",
                p_record: values.record,
                p_note: values.note,
              });
            else {
              await queryRpc<string>("fleet_save", {
                p_grant: grant,
                p_action: action,
                p_id: id,
                p_data: payload,
              });
            }
            setForm(undefined);
            await Promise.all(
              ["fleet", "fleet-trips", "fuel-open-batches", "vehicle-detail", "money", "home"].map(
                (area) => cache.invalidateQueries({ queryKey: [area, account] }),
              ),
            );
            return "Saved.";
          });
        }}
      />
    );
    return (
      <Screen
        title={titles[action]}
        parent={page === "fleet" ? "Fleet" : "Diesel and fuel"}
        appearance="form"
        navigationDisabled={job.busy}
        unsaved={dirty}
        onBack={() => {
          if (!job.busy) {
            setForm(undefined);
            job.resetFeedback();
          }
        }}
        footer={saveAction}
      >
        <Panel category={page === "fleet" ? "fleet" : "fuel"}>
          {action === "type" ? (
            <>
              {field("name", "Type name")}
              {pick("tracking", "Meter type", [
                option("KM", "Kilometres"),
                option("HOURS", "Hours"),
                option("BOTH", "Kilometres and hours"),
              ])}
              <VehicleTypeFields
                fields={typeFields}
                checked={checked}
                onChange={(value) => {
                  setDirty(true);
                  job.resetFeedback();
                  setTypeFields(value);
                }}
                onAdd={() => {
                  setDirty(true);
                  setTypeFields((previous) => [
                    ...previous,
                    {
                      key: "field_" + Crypto.randomUUID().replaceAll("-", ""),
                      label: "",
                      type: "text",
                      required: false,
                    },
                  ]);
                }}
              />
              {checked && errors.fields ? <Copy error>{errors.fields}</Copy> : null}
            </>
          ) : null}
          {action === "vehicle" ? (
            <>
              {field("registration", "Registration")}
              <Field
                label="Vehicle name (optional)"
                value={values.name ?? ""}
                onChangeText={(value) => set("name", value)}
                error={checked ? errors.vehicleName : undefined}
              />
              {pick("type", "Vehicle type", data.types)}
              {pick("status", "Status", [
                option("ACTIVE", "Active"),
                option("MAINTENANCE", "Maintenance"),
                option("INACTIVE", "Inactive"),
              ])}
              {(!values.status || values.status === "ACTIVE") && values.site
                ? pick("driver", "Assign driver (optional)", [
                    option("", "No assignment"),
                    ...data.drivers.filter((item) => item.site_id === values.site),
                  ])
                : null}
              {metadata(fieldsForVehicle)}
            </>
          ) : null}
          {action === "vehicle" || stockPurchase ? (
            <SiteField
              items={data.sites}
              value={values.site}
              onChange={(value) => set("site", value)}
              error={checked ? errors.site : undefined}
            />
          ) : null}
          {vehiclePicker
            ? pick(
                "vehicle",
                "Vehicle",
                candidates.map((item) =>
                  option(item.id, `${item.registration}${item.name ? ` · ${item.name}` : ""}`),
                ),
              )
            : null}
          {action === "assign" && vehicle ? (
            <Copy>
              {vehicle.registration} · Current driver: {driverNameOf(vehicle.driver_grant)}
            </Copy>
          ) : null}
          {action === "assign" && vehicle && eligibleDrivers.length === 0 ? (
            <Copy>No eligible drivers are assigned to this site. Add or assign staff first.</Copy>
          ) : null}
          {action === "assign" ? pick("driver", "Driver", eligibleDrivers) : null}
          {action === "switch_decision"
            ? pick(
                "decision",
                "Decision",
                role === "driver"
                  ? [option("CANCELLED", "Cancel my request")]
                  : [option("APPROVED", "Approve switch"), option("REJECTED", "Reject switch")],
              )
            : null}
          {hasDate ? (
            <BusinessDate
              value={values.date ?? ""}
              today={data.businessDate}
              window={window}
              onChange={(value) => set("date", value)}
              error={checked ? errors.date : undefined}
            />
          ) : null}
          {action === "evening" && vehicleDay && vehicle ? (
            <Copy>
              Start reading ·{" "}
              {vehicle.tracking === "HOURS"
                ? `${vehicleDay.start_reading} hours`
                : `${vehicleDay.start_reading} km`}
              {vehicle.tracking === "BOTH" ? ` · ${vehicleDay.start_hours} hours` : ""}
            </Copy>
          ) : null}
          {["purchase", "issue", "fill"].includes(action) ? amount("litres", "Litres") : null}
          {availableStock !== null && Number(values.litres) > availableStock ? (
            <Button
              title="Refresh diesel stock"
              variant="secondary"
              disabled={query.isFetching || job.busy}
              onPress={() => {
                void query.refetch();
              }}
            />
          ) : null}
          {stockPurchase ? (
            <>
              {amount("price", "Price per litre (₹)")}
              {amount("total", "Total amount (₹)")}
            </>
          ) : null}
          {meter && vehicle ? (
            <>
              {amount(
                "reading",
                `${vehicle.tracking === "HOURS" ? "Hour meter" : "Odometer"}${action === "issue" ? " (optional)" : ""}`,
              )}
              {vehicle.tracking === "BOTH"
                ? amount("hours", `Hour meter${action === "issue" ? " (optional)" : ""}`)
                : null}
            </>
          ) : null}
          {action === "evening" ? amount("hoursWorked", "Hours worked (optional)") : null}
          {action === "evening" ? amount("loads", "Loads (optional)") : null}
          {action === "fill" ? (
            <>
              {pick("source", "Payment source", [
                option("SITE_STOCK", "Site stock"),
                option("SELF_PAY", "Paid by driver"),
                option("SHOP_CREDIT", "Shop credit"),
              ])}
              {values.source === "SELF_PAY" || values.source === "SHOP_CREDIT"
                ? amount("total", "Total amount (₹)")
                : null}
              {values.source === "SHOP_CREDIT"
                ? pick("vendor", "Vendor", vendors.data?.vendors ?? [])
                : null}
              {vendors.error ? <Copy error>{vendors.error.message}</Copy> : null}
            </>
          ) : null}
          {action === "acknowledge"
            ? pick("decision", "Outcome", [
                option("CONFIRMED", "Confirm diesel received"),
                option("FLAGGED", "Flag discrepancy"),
              ])
            : null}
          {review
            ? pick("decision", "Review outcome", [
                option("VERIFIED", "Verify"),
                option("FLAGGED", "Flag"),
              ])
            : null}
          {meter || stockPurchase || review || voiding
            ? field(
                "note",
                voiding
                  ? "Reason for voiding"
                  : values.decision === "FLAGGED"
                    ? "Explain the discrepancy"
                    : "Notes (optional)",
              )
            : null}
          {review && values.record ? (
            <ViewProof
              grant={grant}
              kind={action === "review_issue" ? "issue" : "fill"}
              record={values.record}
            />
          ) : null}
          {feedback}
        </Panel>
      </Screen>
    );
  }

  if (page === "fuel" && !fuelView)
    return (
      <Screen
        title="Diesel and fuel"
        eyebrow={workspace.site_name ?? workspace.company_name}
        onBack={onBack}
        refresh={{
          fetching: query.isFetching || openBatchesQuery.isFetching,
          updatedAt: Math.max(query.dataUpdatedAt, openBatchesQuery.dataUpdatedAt),
          failed: query.isError || openBatchesQuery.isError,
          onRefresh: () =>
            Promise.all([
              query.refetch({ throwOnError: true, cancelRefetch: false }),
              openBatchesQuery.refetch({ throwOnError: true, cancelRefetch: false }),
            ]),
        }}
      >
        {feedback}
        {query.error ? <Copy error>{query.error.message}</Copy> : null}
        {!workspace.site_id && data.sites.length > 1 ? (
          <Choices
            title="Filter site"
            items={[option("all", "All sites"), ...data.sites]}
            value={site ?? "all"}
            onChange={(value) => setSite(value === "all" ? undefined : value)}
          />
        ) : null}
        {data.stock != null ? (
          <Metric label="Diesel in stock" value={data.stock + " L"} category="fuel" />
        ) : null}
        {role !== "driver" ? (
          <Panel title="Remaining stock by purchase · FIFO" category="fuel">
            <Copy>
              Oldest diesel is issued first. Each row shows the purchase rate and litres still left.
            </Copy>
            {openBatchesQuery.error ? <Copy error>{openBatchesQuery.error.message}</Copy> : null}
            {openBatchesQuery.isPending ? (
              <Loading label="Loading remaining diesel batches" />
            ) : null}
            {openBatchesQuery.data?.length === 0 ? (
              <EmptyState category="fuel" title="No diesel stock remaining" />
            ) : null}
            {(openBatchesQuery.data ?? [])
              .slice(0, showAllStockBatches ? undefined : 8)
              .map((batch) => (
                <RecordRow
                  key={batch.id}
                  title={`Bought ${fleetDate(batch.business_date)}`}
                  subtitle={`${batch.site_name} · ${batch.price_paise ? `${rupees(batch.price_paise)}/L` : "Rate unavailable"} · ${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 3 }).format(batch.litres)} L purchased`}
                  amount={`${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 3 }).format(batch.remaining)} L left`}
                  category="fuel"
                />
              ))}
            {(openBatchesQuery.data?.length ?? 0) > 8 ? (
              <SectionLink
                title={
                  showAllStockBatches
                    ? "Show fewer batches"
                    : `Show all ${openBatchesQuery.data!.length} batches`
                }
                subtitle={
                  showAllStockBatches
                    ? "Keep the oldest purchases at the top"
                    : `${openBatchesQuery.data!.length - 8} more purchases · oldest first`
                }
                category="fuel"
                icon="list"
                onPress={() => setShowAllStockBatches((current) => !current)}
              />
            ) : null}
          </Panel>
        ) : null}
        <Panel>
          {operator ? (
            <>
              <SectionLink
                title={titles.purchase}
                category="fuel"
                icon="plus"
                onPress={() => start("purchase")}
              />
              <SectionLink
                title={titles.issue}
                category="fuel"
                icon="truck"
                onPress={() => start("issue")}
              />
            </>
          ) : null}
          {["owner", "site_manager", "driver"].includes(role) ? (
            <SectionLink
              title={titles.fill}
              category="fuel"
              icon="gas-pump"
              onPress={() =>
                start("fill", {
                  source: "SITE_STOCK",
                  vehicle: ownVehicles.length === 1 ? ownVehicles[0]!.id : "",
                })
              }
            />
          ) : null}
          <SectionLink
            title="Diesel records"
            subtitle="Stock purchases and issues"
            category="fuel"
            icon="clipboard-text"
            onPress={() => setFuelView("records")}
          />
          <SectionLink
            title="Fuel fills"
            subtitle="Vehicle fill history"
            category="fuel"
            onPress={() => setFuelView("fills")}
          />
        </Panel>
      </Screen>
    );

  return (
    <Screen
      refresh={queryRefresh(query)}
      title={page === "fleet" ? "Fleet" : fuelView === "records" ? "Diesel records" : "Fuel fills"}
      eyebrow={workspace.site_name ?? workspace.company_name}
      parent={page === "fuel" ? "Diesel and fuel" : undefined}
      onBack={page === "fleet" ? onBack : () => setFuelView(undefined)}
    >
      {feedback}
      {query.error ? <Copy error>{query.error.message}</Copy> : null}
      {!workspace.site_id && data.sites.length > 1 ? (
        <FilterChips
          label="Site"
          choices={[option("all", "All sites"), ...data.sites]}
          value={site ?? "all"}
          onChange={(value) => setSite(value === "all" ? undefined : value)}
        />
      ) : null}
      {page === "fleet" ? (
        <>
          {managesVehicles || (operator && data.vehicles.length > 0) ? (
            <Panel title="Vehicle management" category="fleet">
              {managesVehicles ? (
                <SectionLink
                  title="Fleet reminders"
                  category="fleet"
                  icon="bell"
                  onPress={() => setRemindersOpen(true)}
                />
              ) : null}
              {role === "owner" ? (
                <SectionLink
                  title={titles.type}
                  category="fleet"
                  icon="gear"
                  onPress={() => start("type", { tracking: "KM" })}
                />
              ) : null}
              {managesVehicles ? (
                <SectionLink
                  title={titles.vehicle}
                  category="fleet"
                  icon="plus"
                  onPress={() => start("vehicle")}
                />
              ) : null}
              {operator && data.vehicles.length ? (
                <SectionLink
                  title={titles.assign}
                  category="fleet"
                  icon="identification-card"
                  onPress={() => start("assign")}
                />
              ) : null}
            </Panel>
          ) : null}
          {role === "driver" || role === "site_manager" ? (
            <Panel title="Daily operations" category="fleet">
              {role === "driver" ? (
                <SectionLink
                  title={titles.switch_request}
                  category="fleet"
                  icon="truck"
                  onPress={() => start("switch_request")}
                />
              ) : null}
              {["driver", "site_manager"].includes(role) ? (
                <>
                  <SectionLink
                    title={titles.morning}
                    category="fleet"
                    icon="clock"
                    onPress={() =>
                      start(
                        "morning",
                        ownVehicles.length === 1 ? { vehicle: ownVehicles[0]!.id } : {},
                      )
                    }
                  />
                  <SectionLink
                    title={titles.evening}
                    category="fleet"
                    icon="check-circle"
                    onPress={() =>
                      start(
                        "evening",
                        ownVehicles.length === 1 ? { vehicle: ownVehicles[0]!.id } : {},
                      )
                    }
                  />
                </>
              ) : null}
            </Panel>
          ) : null}
          <Panel title="History" category="fleet">
            <SectionLink
              title="Trip history"
              category="fleet"
              icon="clipboard-text"
              onPress={() => setTripsOpen(true)}
            />
          </Panel>
          <Panel title="Vehicles">
            {!data.vehicles.some((item) => role !== "driver" || item.driver_grant === grant) ? (
              <EmptyState category="fleet" title="No vehicles available" />
            ) : null}
            {data.vehicles
              .filter((item) => role !== "driver" || item.driver_grant === grant)
              .map((item) => (
                <RecordRow
                  key={item.id}
                  title={item.registration}
                  subtitle={[item.name, `${item.tracking} meter`].filter(Boolean).join(" · ")}
                  status={item.status}
                  category="fleet"
                  onPress={() => {
                    setChecked(false);
                    job.resetFeedback();
                    setVehicleOpen(item);
                    setVehicleName(item.name ?? "");
                    setVehicleStatus(item.status);
                    setRegistration(item.registration);
                    setVehicleValues(item.customValues ?? {});
                    setDocumentDates(item.documentDates ?? {});
                  }}
                />
              ))}
          </Panel>
          {operator || role === "driver" ? (
            <Panel title="Pending vehicle switches" category="fleet">
              {!data.switches.some((item) => item.status === "PENDING") ? (
                <Copy>No pending vehicle switch requests.</Copy>
              ) : null}
              {data.switches
                .filter((item) => item.status === "PENDING")
                .map((item) => (
                  <RecordRow
                    key={item.id}
                    title={nameOf(item.vehicle_id)}
                    subtitle={
                      role === "driver"
                        ? "Your request is awaiting a decision"
                        : `Driver: ${driverNameOf(item.driver_grant)}`
                    }
                    category="fleet"
                    status="Pending"
                    onPress={() =>
                      start("switch_decision", {
                        request: item.id,
                        vehicle: item.vehicle_id,
                        ...(role === "driver" ? { decision: "CANCELLED" } : {}),
                      })
                    }
                  />
                ))}
            </Panel>
          ) : null}
          <HistoryPeriod range={range} onChange={setRange} today={data.businessDate} />
          <Panel title="Recent readings">
            {!data.days.length ? <EmptyState category="fleet" title="No readings yet" /> : null}
            {data.days.map((item) => {
              const readingVehicle = data.vehicles.find(
                (vehicle) => vehicle.id === item.vehicle_id,
              );
              const unit = readingVehicle?.tracking === "HOURS" ? "hour meter" : "kilometre meter";
              return (
                <RecordRow
                  key={item.id}
                  title={nameOf(item.vehicle_id)}
                  subtitle={`${fleetDate(item.business_date)} · ${unit}`}
                  category="fleet"
                  amount={
                    String(item.start_reading) +
                    (item.end_reading == null ? "" : " → " + item.end_reading)
                  }
                />
              );
            })}
          </Panel>
        </>
      ) : (
        <>
          <HistoryPeriod range={range} onChange={setRange} today={data.businessDate} />
          {fuelView === "records" ? (
            <>
              <Panel title="Diesel issues">
                {!data.issues.length ? (
                  <EmptyState category="fuel" title="No diesel issues in this period" />
                ) : null}
                {data.issues.map((item) => (
                  <RecordRow
                    key={item.id}
                    title={nameOf(item.vehicle_id)}
                    subtitle={item.business_date}
                    category="fuel"
                    amount={item.litres + " L"}
                    status={item.voided_at ? "Void" : (item.review ?? item.ack)}
                    onPress={() =>
                      setProofRecord({ kind: "issue", id: item.id, title: nameOf(item.vehicle_id) })
                    }
                  />
                ))}
              </Panel>
              {role === "driver"
                ? data.issues
                    .filter((item) => item.ack === "PENDING" && !item.voided_at)
                    .map((item) => (
                      <Button
                        key={item.id}
                        title={`Acknowledge ${item.litres} L · ${nameOf(item.vehicle_id)}`}
                        variant="secondary"
                        onPress={() =>
                          start("acknowledge", {
                            issue: item.id,
                            vehicle: item.vehicle_id,
                            decision: "CONFIRMED",
                          })
                        }
                      />
                    ))
                : null}
              {reviewer
                ? data.issues
                    .filter(
                      (item) =>
                        item.ack !== "PENDING" && item.review !== "VERIFIED" && !item.voided_at,
                    )
                    .map((item) => (
                      <Button
                        key={item.id}
                        title={`Review issue · ${nameOf(item.vehicle_id)}`}
                        variant="secondary"
                        onPress={() =>
                          start("review_issue", { record: item.id, decision: "VERIFIED" })
                        }
                      />
                    ))
                : null}
              <Panel title="Stock purchases">
                {!data.purchases.length ? (
                  <EmptyState category="fuel" title="No diesel purchases in this period" />
                ) : null}
                {data.purchases.map((item) => (
                  <RecordRow
                    key={item.id}
                    title={item.litres + " L purchased"}
                    subtitle={item.business_date + " · " + item.remaining + " L remaining"}
                    category="fuel"
                    amount={item.total_paise ? rupees(item.total_paise) : undefined}
                    status={item.voided_at ? "Void" : undefined}
                    onPress={() =>
                      setProofRecord({
                        kind: "purchase",
                        id: item.id,
                        title: item.litres + " L purchased",
                      })
                    }
                  />
                ))}
              </Panel>
              {operator
                ? data.issues
                    .filter((item) => item.review !== "VERIFIED" && !item.voided_at)
                    .map((item) => (
                      <Button
                        key={item.id}
                        title={`Void issue · ${item.litres} L · ${nameOf(item.vehicle_id)}`}
                        variant="secondary"
                        onPress={() => start("void_issue", { record: item.id })}
                      />
                    ))
                : null}
              {operator
                ? data.purchases
                    .filter((item) => !item.voided_at && item.remaining === item.litres)
                    .map((item) => (
                      <Button
                        key={item.id}
                        title={`Void purchase · ${item.business_date} · ${item.litres} L`}
                        variant="secondary"
                        onPress={() => start("void_purchase", { record: item.id })}
                      />
                    ))
                : null}
            </>
          ) : (
            <>
              <Panel title="Vehicle fuel fills">
                {!data.fills.length ? (
                  <EmptyState category="fuel" title="No fuel fills in this period" />
                ) : null}
                {data.fills.map((item) => (
                  <RecordRow
                    key={item.id}
                    title={nameOf(item.vehicle_id)}
                    category="fuel"
                    status={item.review ?? undefined}
                    subtitle={
                      item.business_date +
                      " · " +
                      item.source.toLowerCase().replaceAll("_", " ") +
                      " · " +
                      item.litres +
                      " L"
                    }
                    amount={item.amount_paise ? rupees(item.amount_paise) : undefined}
                    onPress={() =>
                      setProofRecord({ kind: "fill", id: item.id, title: nameOf(item.vehicle_id) })
                    }
                  />
                ))}
              </Panel>
              {reviewer
                ? data.fills
                    .filter((item) => item.review !== "VERIFIED")
                    .map((item) => (
                      <Button
                        key={item.id}
                        title={`Review fill · ${nameOf(item.vehicle_id)}`}
                        variant="secondary"
                        onPress={() =>
                          start("review_fill", { record: item.id, decision: "VERIFIED" })
                        }
                      />
                    ))
                : null}
            </>
          )}
        </>
      )}
    </Screen>
  );
}
