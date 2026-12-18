import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { queryRpc } from "@/src/infra/supabase";
import { queryRefresh } from "@/src/ui/queryRefresh";
import { Button, Copy, Loading, Screen } from "@/src/ui/primitives";
import {
  EmptyState,
  Metric,
  Panel,
  RecordRow,
  SectionLink,
  FilterChips,
} from "@/src/ui/techBuilderViews";
import {
  Choices,
  DatePeriod,
  dateToday,
  daysAgo,
  option,
  periodError,
  dateError,
  type Choice,
} from "@/src/ui/workflowFields";
import { colors, font } from "@/src/ui/techBuilderTheme";
import { rupees } from "../money/paise";
import type { Workspace } from "../foundation/choices";
import { InlineBanner } from "../ads/InlineBanner";

type Section =
  | "overview"
  | "daily"
  | "money"
  | "people"
  | "vehicles"
  | "vendors"
  | "materials"
  | "progress"
  | "custom";
type Daily = { date: string; progress: string; damage: string; spent: string; fuelLitres: string };
type Summary = {
  period: { from: string; to: string };
  money: {
    spent: string;
    transactions: { kind: string; amount: string; count: string }[];
    categories: { category: string; amount: string; count: string }[];
  };
  field: { progress: string; damage: string; progressDays: string; daily: Daily[] };
  materials: { kind: string; quantity: string; count: string }[];
  fleet: {
    vehicleDays: string;
    distance: string;
    fuel: { kind: string; litres: string; count: string }[];
  };
  vendors: {
    id: string;
    name: string;
    purchased: string;
    paid: string;
    received: string;
    balance: string;
  }[];
};
type Rollup = {
  id: string;
  name: string;
  role: string;
  received: string;
  given: string;
  spent: string;
  balance: string;
  byCategory: Record<string, string>;
};
type SalaryBill = {
  total: string;
  rows: { id: string; name: string; rate: string | null; paid: string }[];
};
type VendorLedger = {
  purchased: string;
  paid: string;
  received: string;
  balance: string;
  months: { month: string; purchased: string; paid: string; received: string }[];
};
type DailyMetric = "progress" | "damage" | "spent" | "fuelLitres";
const sections: {
  key: Section;
  label: string;
  hint: string;
  category: "reports" | "money" | "people" | "fleet" | "vendors" | "materials" | "progress";
  icon:
    | "chart-bar"
    | "notebook"
    | "users"
    | "truck"
    | "storefront"
    | "package"
    | "clipboard-text"
    | "clock";
}[] = [
  {
    key: "daily",
    label: "Day by day",
    hint: "Daily activity in the selected period",
    category: "reports",
    icon: "clock",
  },
  {
    key: "money",
    label: "Money",
    hint: "Spending and transaction breakdown",
    category: "money",
    icon: "notebook",
  },
  {
    key: "people",
    label: "People",
    hint: "Work cash held by each person",
    category: "people",
    icon: "users",
  },
  {
    key: "vehicles",
    label: "Vehicles",
    hint: "Meter days, distance and diesel",
    category: "fleet",
    icon: "truck",
  },
  {
    key: "vendors",
    label: "Vendors",
    hint: "Purchase, payment and balance overview",
    category: "vendors",
    icon: "storefront",
  },
  {
    key: "materials",
    label: "Materials",
    hint: "Material movements and quantities",
    category: "materials",
    icon: "package",
  },
  {
    key: "progress",
    label: "Progress",
    hint: "Progress and damage activity",
    category: "progress",
    icon: "clipboard-text",
  },
  {
    key: "custom",
    label: "Custom graph",
    hint: "Compare one metric over time",
    category: "reports",
    icon: "chart-bar",
  },
];
const metricLabels: Record<DailyMetric, string> = {
  progress: "Progress entries",
  damage: "Damage reports",
  spent: "Expense spend",
  fuelLitres: "Diesel litres",
};
const n = (value: string | number) =>
  new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(Number(value) || 0);

export function Insights({
  workspace,
  onBack,
  onOpen,
}: {
  workspace: Workspace;
  onBack: () => void;
  onOpen: (destination: "money" | "fleet" | "fuel" | "reports" | "materials") => void;
}) {
  const [section, setSection] = useState<Section>("overview");
  const [site, setSite] = useState(workspace.site_id ?? "");
  const [from, setFrom] = useState(daysAgo(29));
  const [to, setTo] = useState(dateToday());
  const [preset, setPreset] = useState("30");
  const [checked, setChecked] = useState(false);
  const [metric, setMetric] = useState<DailyMetric>("progress");
  const [vendorId, setVendorId] = useState<string>();
  const role = workspace.role;
  const grant = workspace.grant_id;
  const sitesQuery = useQuery({
    queryKey: ["insights-sites", grant],
    enabled: role === "owner",
    queryFn: ({ signal }) =>
      queryRpc<{ sites: Choice[] }>("field_bootstrap", { p_grant: grant }, signal),
  });
  const siteId =
    role === "owner" ? site || sitesQuery.data?.sites[0]?.id || "" : (workspace.site_id ?? "");
  const rangeIssue = dateError(from) ?? dateError(to) ?? periodError(from, to, 367);
  const summaryQuery = useQuery({
    queryKey: ["insights-summary", grant, siteId, from, to],
    enabled: Boolean(siteId && !rangeIssue),
    queryFn: ({ signal }) =>
      queryRpc<Summary>(
        "insights_summary",
        { p_grant: grant, p_site: siteId, p_from: from, p_to: to },
        signal,
      ),
  });
  const rollupQuery = useQuery({
    queryKey: ["insights-people", grant, siteId],
    enabled: Boolean(section === "people" && siteId),
    queryFn: ({ signal }) =>
      queryRpc<Rollup[]>("money_rollup", { p_grant: grant, p_site: siteId }, signal),
  });
  const salaryQuery = useQuery({
    queryKey: ["insights-salaries", grant, siteId, from, to],
    enabled: Boolean(section === "people" && siteId),
    queryFn: ({ signal }) =>
      queryRpc<SalaryBill>(
        "salary_bill",
        { p_grant: grant, p_site: siteId, p_from: from, p_to: to },
        signal,
      ),
  });
  const vendorQuery = useQuery({
    queryKey: ["insights-vendor-ledger", grant, siteId, vendorId],
    enabled: Boolean(section === "vendors" && siteId && vendorId),
    queryFn: ({ signal }) =>
      queryRpc<VendorLedger>(
        "money_vendor_ledger",
        { p_grant: grant, p_site: siteId, p_vendor: vendorId },
        signal,
      ),
  });
  const data = summaryQuery.data;
  const daily = data?.field.daily ?? [];
  const dailyMax = Math.max(1, ...daily.map((row) => Number(row[metric]) || 0));
  const sectionTitle = sections.find((item) => item.key === section)?.label ?? "Insights";
  const back = () =>
    vendorId ? setVendorId(undefined) : section === "overview" ? onBack() : setSection("overview");
  const refresh =
    section === "people"
      ? {
          fetching: rollupQuery.isFetching || salaryQuery.isFetching,
          updatedAt: Math.max(rollupQuery.dataUpdatedAt, salaryQuery.dataUpdatedAt),
          failed: rollupQuery.isError || salaryQuery.isError,
          onRefresh: () => Promise.all([rollupQuery.refetch(), salaryQuery.refetch()]),
        }
      : queryRefresh(summaryQuery);
  const sitePicker =
    role === "owner" ? (
      <Panel title="Site" category="sites">
        <Choices
          title="Site"
          items={sitesQuery.data?.sites.map((item) => option(item.id, item.name)) ?? []}
          value={siteId}
          onChange={setSite}
        />
        {sitesQuery.isPending ? <Loading label="Loading sites" /> : null}
        {sitesQuery.error ? (
          <>
            <Copy error>{sitesQuery.error.message}</Copy>
            <Button
              title="Retry sites"
              variant="secondary"
              onPress={() => {
                void sitesQuery.refetch();
              }}
            />
          </>
        ) : null}
      </Panel>
    ) : (
      <Panel title="Site" category="sites">
        <Copy>{workspace.site_name ?? "Assigned site"}</Copy>
      </Panel>
    );
  const periodPicker = (
    <Panel title="Period" category="reports">
      <FilterChips
        label="Date range"
        choices={[
          option("today", "Today"),
          option("yesterday", "Yesterday"),
          option("7", "Last 7 days"),
          option("30", "Last 30 days"),
          option("custom", "Custom"),
        ]}
        value={preset}
        onChange={(value) => {
          setChecked(false);
          setPreset(value);
          const today = dateToday();
          if (value === "today") {
            setFrom(today);
            setTo(today);
          } else if (value === "yesterday") {
            setFrom(daysAgo(1, today));
            setTo(daysAgo(1, today));
          } else if (value === "custom") {
          } else {
            setFrom(daysAgo(Number(value) - 1, today));
            setTo(today);
          }
        }}
      />
      {preset === "custom" ? (
        <>
          <DatePeriod
            from={from}
            to={to}
            today={dateToday()}
            limit={367}
            showErrors={checked}
            onChange={(a, b) => {
              setFrom(a);
              setTo(b);
            }}
          />
          <Button title="Apply period" variant="secondary" onPress={() => setChecked(true)} />
        </>
      ) : null}
      {checked && rangeIssue ? <Copy error>{rangeIssue}</Copy> : null}
    </Panel>
  );
  const header = (
    <>
      {sitePicker}
      {section === "vendors" ? null : periodPicker}
      {summaryQuery.isPending ? <Loading label="Loading insights" skeleton /> : null}
      {summaryQuery.error ? (
        <>
          <Copy error>{summaryQuery.error.message}</Copy>
          <Button
            title="Retry insights"
            variant="secondary"
            onPress={() => {
              void summaryQuery.refetch();
            }}
          />
        </>
      ) : null}
    </>
  );
  const listRows: { id: string; row: Daily }[] = daily.map((row) => ({ id: row.date, row }));
  const listProps =
    section === "daily" && data
      ? {
          data: listRows,
          renderItem: (item: { id: string; row: Daily }) => {
            const value = Number(item.row[metric]) || 0;
            const width = `${Math.max(value ? 3 : 0, (value / dailyMax) * 100)}%` as `${number}%`;
            return (
              <Panel category="reports">
                <RecordRow
                  title={item.row.date}
                  subtitle={`Progress ${item.row.progress} · Damage ${item.row.damage} · Spend ${rupees(item.row.spent)} · Diesel ${n(item.row.fuelLitres)} L`}
                  category="reports"
                  amount={
                    metric === "spent"
                      ? rupees(item.row.spent)
                      : `${n(value)}${metric === "fuelLitres" ? " L" : ""}`
                  }
                />
                <View style={styles.track}>
                  <View style={[styles.bar, { width }]} />
                </View>
              </Panel>
            );
          },
        }
      : undefined;
  return (
    <Screen
      title={section === "overview" ? "Insights" : sectionTitle}
      parent="Insights"
      onBack={back}
      refresh={refresh}
      list={listProps}
    >
      {header}
      <InlineBanner placement="insights" />
      {!siteId && !sitesQuery.isPending ? (
        <EmptyState
          category="sites"
          title="No active site available"
          detail="Insights are grouped by construction site. Add or activate a site in Company admin."
        />
      ) : null}
      {section === "overview" && data ? (
        <>
          <Panel title="Overview" category="reports">
            <Metric
              label="Expenses"
              value={rupees(data.money.spent)}
              category="money"
              detail={`${data.money.categories.reduce((sum, row) => sum + Number(row.count), 0)} expense entries`}
            />
            <Metric
              label="Progress days"
              value={data.field.progressDays}
              category="progress"
              detail={`${data.field.progress} progress reports · ${data.field.damage} damage reports`}
            />
            <Metric
              label="Vehicle days"
              value={data.fleet.vehicleDays}
              category="fleet"
              detail={`${n(data.fleet.distance)} distance units recorded`}
            />
          </Panel>
          <Panel title="Analysis sections" category="reports">
            {sections.map((item) => (
              <SectionLink
                key={item.key}
                title={item.label}
                subtitle={item.hint}
                category={item.category}
                icon={item.icon}
                onPress={() => setSection(item.key)}
              />
            ))}
          </Panel>
          <Panel title="Open operational pages" category="reports">
            <SectionLink
              title="Khata"
              subtitle="Open money records"
              category="money"
              icon="notebook"
              onPress={() => onOpen("money")}
            />
            <SectionLink
              title="Fleet"
              subtitle="Vehicles and documents"
              category="fleet"
              icon="truck"
              onPress={() => onOpen("fleet")}
            />
            <SectionLink
              title="Fuel"
              subtitle="Diesel and fuel records"
              category="fuel"
              icon="gas-pump"
              onPress={() => onOpen("fuel")}
            />
            <SectionLink
              title="Materials"
              subtitle="Stock and movements"
              category="materials"
              icon="package"
              onPress={() => onOpen("materials")}
            />
            <SectionLink
              title="Excel reports"
              subtitle="Download a workbook for this period"
              category="reports"
              icon="chart-bar"
              onPress={() => onOpen("reports")}
            />
          </Panel>
        </>
      ) : null}
      {section === "daily" ? (
        <>
          {data ? (
            <>
              <Choices
                title="Daily metric"
                items={Object.entries(metricLabels).map(([id, name]) => option(id, name))}
                value={metric}
                onChange={(value) => setMetric(value as DailyMetric)}
              />
              {!daily.length ? (
                <EmptyState category="reports" title="No activity in this period" />
              ) : null}
            </>
          ) : null}
        </>
      ) : null}
      {section === "money" && data ? (
        <Panel title="Money analysis" category="money">
          <Metric label="Expense spend" value={rupees(data.money.spent)} category="money" />
          {data.money.transactions.map((row) => (
            <RecordRow
              key={row.kind}
              title={row.kind.toLowerCase().replaceAll("_", " ")}
              subtitle={`${row.count} transactions`}
              category="money"
              amount={rupees(row.amount)}
            />
          ))}
          <Copy>Expense categories</Copy>
          {data.money.categories.length ? (
            data.money.categories.map((row) => (
              <RecordRow
                key={row.category}
                title={row.category.toLowerCase()}
                subtitle={`${row.count} entries`}
                category="money"
                amount={rupees(row.amount)}
              />
            ))
          ) : (
            <EmptyState category="money" title="No expenses in this period" />
          )}
        </Panel>
      ) : null}
      {section === "people" ? (
        <>
          <Panel title="Salary payments in period" category="people">
            {salaryQuery.isPending ? <Loading label="Loading salary summary" /> : null}
            {salaryQuery.error ? (
              <>
                <Copy error>{salaryQuery.error.message}</Copy>
                <Button
                  title="Retry salary summary"
                  variant="secondary"
                  onPress={() => {
                    void salaryQuery.refetch();
                  }}
                />
              </>
            ) : null}
            {salaryQuery.data ? (
              <>
                <Metric
                  label="Salary paid"
                  value={rupees(salaryQuery.data.total)}
                  category="money"
                  detail={`${salaryQuery.data.rows.length} people paid`}
                />
                {salaryQuery.data.rows.length ? (
                  salaryQuery.data.rows.map((person) => (
                    <RecordRow
                      key={person.id}
                      title={person.name}
                      subtitle={`Paid ${rupees(person.paid)}${person.rate ? ` · Rate ${rupees(person.rate)}/day` : ""}`}
                      category="people"
                      amount={rupees(person.paid)}
                    />
                  ))
                ) : (
                  <EmptyState category="people" title="No salary payments in this period" />
                )}
              </>
            ) : null}
          </Panel>
          <Panel title="Work cash by person" category="people">
            {rollupQuery.isPending ? <Loading label="Loading people balances" /> : null}
            {rollupQuery.error ? <Copy error>{rollupQuery.error.message}</Copy> : null}
            {rollupQuery.data?.length
              ? rollupQuery.data.map((person) => (
                  <RecordRow
                    key={person.id}
                    title={person.name}
                    subtitle={`${person.role.replaceAll("_", " ")} · Received ${rupees(person.received)} · Spent ${rupees(person.spent)}`}
                    category="people"
                    amount={rupees(person.balance)}
                  />
                ))
              : null}
            {rollupQuery.data?.length === 0 ? (
              <EmptyState category="people" title="No work cash activity yet" />
            ) : null}
          </Panel>
        </>
      ) : null}
      {section === "vehicles" && data ? (
        <Panel title="Vehicle and diesel summary" category="fleet">
          <Metric label="Vehicle days" value={data.fleet.vehicleDays} category="fleet" />
          <Metric label="Distance recorded" value={n(data.fleet.distance)} category="fleet" />
          {data.fleet.fuel.map((item) => (
            <RecordRow
              key={item.kind}
              title={`Diesel ${item.kind}`}
              subtitle={`${item.count} records`}
              category="fuel"
              amount={`${n(item.litres)} L`}
            />
          ))}
          {!data.fleet.fuel.length ? (
            <EmptyState category="fuel" title="No fuel records in this period" />
          ) : null}
        </Panel>
      ) : null}
      {section === "vendors" && data ? (
        <>
          {vendorId ? (
            <>
              <Button
                title="Back to vendors"
                variant="secondary"
                onPress={() => setVendorId(undefined)}
              />
              {vendorQuery.isPending ? <Loading label="Loading vendor ledger" /> : null}
              {vendorQuery.error ? (
                <>
                  <Copy error>{vendorQuery.error.message}</Copy>
                  <Button
                    title="Retry vendor ledger"
                    variant="secondary"
                    onPress={() => {
                      void vendorQuery.refetch();
                    }}
                  />
                </>
              ) : null}
              {vendorQuery.data ? (
                <Panel title="Lifetime vendor ledger" category="vendors">
                  <Metric
                    label="Purchased"
                    value={rupees(vendorQuery.data.purchased)}
                    category="money"
                  />
                  <Metric label="Paid" value={rupees(vendorQuery.data.paid)} category="money" />
                  <Metric
                    label="Received"
                    value={rupees(vendorQuery.data.received)}
                    category="money"
                  />
                  <Metric
                    label="Outstanding balance"
                    value={rupees(vendorQuery.data.balance)}
                    category="vendors"
                  />
                  <Copy>Monthly activity · newest month first</Copy>
                  {vendorQuery.data.months.length ? (
                    vendorQuery.data.months.map((month) => (
                      <RecordRow
                        key={month.month}
                        title={month.month}
                        subtitle={`Purchased ${rupees(month.purchased)} · Paid ${rupees(month.paid)} · Received ${rupees(month.received)}`}
                        category="vendors"
                      />
                    ))
                  ) : (
                    <EmptyState category="vendors" title="No vendor activity" />
                  )}
                </Panel>
              ) : null}
            </>
          ) : (
            <Panel title="Vendor balances" category="vendors">
              <Copy>Lifetime balances, matching the vendor ledger.</Copy>
              {data.vendors.length ? (
                data.vendors.map((vendor) => (
                  <RecordRow
                    key={vendor.id}
                    title={vendor.name}
                    subtitle={`Purchased ${rupees(vendor.purchased)} · Paid ${rupees(vendor.paid)} · Received ${rupees(vendor.received)}`}
                    category="vendors"
                    amount={rupees(vendor.balance)}
                    onPress={() => setVendorId(vendor.id)}
                  />
                ))
              ) : (
                <EmptyState category="vendors" title="No vendor activity" />
              )}
            </Panel>
          )}
        </>
      ) : null}
      {section === "materials" && data ? (
        <Panel title="Material movements" category="materials">
          {data.materials.map((row) => (
            <RecordRow
              key={row.kind}
              title={row.kind.toLowerCase()}
              subtitle={`${row.count} movements`}
              category="materials"
              amount={n(row.quantity)}
            />
          ))}
          {!data.materials.length ? (
            <EmptyState category="materials" title="No material movements in this period" />
          ) : null}
        </Panel>
      ) : null}
      {section === "progress" && data ? (
        <Panel title="Progress and damage" category="progress">
          <Metric label="Progress days" value={data.field.progressDays} category="progress" />
          <Metric label="Progress reports" value={data.field.progress} category="progress" />
          <Metric label="Damage reports" value={data.field.damage} category="complaints" />
          {daily
            .filter((row) => Number(row.progress) || Number(row.damage))
            .slice(-15)
            .reverse()
            .map((row) => (
              <RecordRow
                key={row.date}
                title={row.date}
                subtitle={`${row.progress} progress · ${row.damage} damage`}
                category="progress"
              />
            ))}
        </Panel>
      ) : null}
      {section === "custom" && data ? (
        <Panel title="Custom graph" category="reports">
          <Choices
            title="Metric"
            items={Object.entries(metricLabels).map(([id, name]) => option(id, name))}
            value={metric}
            onChange={(value) => setMetric(value as DailyMetric)}
          />
          {daily.map((row) => {
            const value = Number(row[metric]) || 0;
            const width = `${Math.max(value ? 3 : 0, (value / dailyMax) * 100)}%` as `${number}%`;
            return (
              <View key={row.date} style={styles.chartRow}>
                <Text style={styles.chartLabel}>{row.date.slice(5)}</Text>
                <View style={styles.track}>
                  <View style={[styles.bar, { width }]} />
                </View>
                <Text style={styles.chartValue}>
                  {metric === "spent"
                    ? rupees(row.spent)
                    : `${n(value)}${metric === "fuelLitres" ? " L" : ""}`}
                </Text>
              </View>
            );
          })}
        </Panel>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 8,
    borderRadius: 8,
    backgroundColor: colors.sunken,
    overflow: "hidden",
    marginTop: 8,
  },
  bar: { height: 8, borderRadius: 8, backgroundColor: colors.primary },
  chartRow: { flexDirection: "row", alignItems: "center", gap: 8, minHeight: 44 },
  chartLabel: { width: 46, color: colors.secondary, fontFamily: font.medium, fontSize: 12 },
  chartValue: {
    minWidth: 65,
    textAlign: "right",
    color: colors.ink,
    fontFamily: font.medium,
    fontSize: 12,
  },
});
