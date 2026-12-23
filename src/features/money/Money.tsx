import { useFieldFocus } from "@/src/ui/useFieldFocus";
import { queryRefresh } from "@/src/ui/queryRefresh";
import { useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import * as Crypto from "expo-crypto";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { queryRpc } from "@/src/infra/supabase";
import { Button, Copy, Field, Icon, Loading, Screen } from "@/src/ui/primitives";
import {
  EmptyState,
  FilterChips,
  Metric,
  Panel,
  RecordRow,
  SectionLink,
} from "@/src/ui/techBuilderViews";
import { useAction } from "@/src/ui/useAction";
import { ViewProof } from "@/src/ui/ViewProof";
import {
  Amount,
  BusinessDate,
  Choices,
  DatePeriod,
  SiteField,
  businessDateError,
  dateError,
  dateToday,
  daysAgo,
  option,
  periodError,
  type Choice,
} from "@/src/ui/workflowFields";
import { roleLabels, type Role, type Workspace } from "../foundation/choices";
import { moneyAmountError, rupees, toPaise } from "./paise";
import { expenseCategories, type ExpensePolicy } from "./expensePolicy";

type ExpenseDetails = {
  method?: string;
  vendor_id?: string;
  bill_no?: string;
  subcategory?: string;
};
type Entry = ExpenseDetails & {
  id: string;
  kind: string;
  amount_paise: string;
  business_date: string;
  note: string | null;
  state: string;
  category?: string;
  review_note?: string;
  from_grant?: string | null;
  to_grant?: string | null;
  vendor_id?: string | null;
};
type Request = ExpenseDetails & {
  id: string;
  site_id: string;
  business_date: string;
  amount_paise: string;
  category: string;
  note: string | null;
  status: string;
  own: boolean;
  can_decide: boolean;
  decision_note?: string;
};
type Vendor = Choice & { phone?: string; sells?: string; siteId?: string };
type VendorMonth = { month: string; purchased: string; paid: string; received: string };
type VendorLedger = {
  purchased: string;
  paid: string;
  received: string;
  balance: string;
  months: VendorMonth[];
};
type Staff = Choice & { role: Role; siteId?: string; khataEnabled: boolean };
type MoneyPage = {
  sites: Choice[];
  vendors: Vendor[];
  vendorBalance: string | null;
  staff: Staff[];
  people: (Choice & { siteId: string })[];
  requests: Request[];
  entries: Entry[];
  balance: { received: string; given: string; spent: string; balance: string };
  salaryRates: { id: string; name: string; date: string; paise: string }[];
  salaryPaid: string | null;
  khataEnabled: boolean;
  expensePolicy: ExpensePolicy;
  businessDate: string;
};
type Action =
  | "expense_request"
  | "direct_expense"
  | "decide_expense"
  | "transfer"
  | "vendor"
  | "vendor_edit"
  | "vendor_payment"
  | "review"
  | "void"
  | "salary_rate"
  | "khata_access";
type Form = { action: Action; id: string; values: Record<string, string> };
type Tab =
  | "give"
  | "receive"
  | "salary"
  | "rollup"
  | "expense"
  | "approvals"
  | "vendors"
  | "verify"
  | "ledger"
  | "requests"
  | "taken";
type Props = {
  account: string;
  workspace: Workspace;
  onBack: () => void;
  onInsights?: () => void;
  shortcut?: {
    view?: Tab;
    action?: "direct_expense" | "expense_request";
    date?: string;
    site?: string;
  };
};

const labels: Record<Action, string> = {
  expense_request: "Request an expense",
  direct_expense: "Add expense",
  decide_expense: "Confirm expense decision",
  transfer: "Record money transfer",
  vendor: "Add vendor",
  vendor_edit: "Edit vendor",
  vendor_payment: "Record vendor payment",
  review: "Verify money entry",
  void: "Void money entry",
  salary_rate: "Set salary rate",
  khata_access: "Khata access",
};
const moneyRank: Record<Role, number> = {
  owner: 5,
  accountant: 4,
  site_manager: 3,
  supervisor: 2,
  driver: 1,
  worker: 1,
};
const words = (text: string) => text.toLowerCase().replaceAll("_", " ");
type Period = { from: string; to: string };

export function Money({ account, workspace, onBack, onInsights, shortcut }: Props) {
  const grant = workspace.grant_id;
  const role = workspace.role;
  const desk = ["owner", "site_manager", "accountant"].includes(role);
  const reviewer = role === "accountant";
  const cache = useQueryClient();
  const job = useAction();
  const [site, setSite] = useState<string>();
  const [vendorId, setVendorId] = useState<string>();
  const [vendorPage, setVendorPage] = useState<"detail" | "pay" | "history">("detail");
  const [vendorHistoryPeriod, setVendorHistoryPeriod] = useState("6");
  const [vendorHistoryKind, setVendorHistoryKind] = useState("all");
  const [vendorMonthsExpanded, setVendorMonthsExpanded] = useState(false);
  const [rollupPerson, setRollupPerson] = useState<
    | {
        id: string;
        name: string;
        role: Role;
        received: string;
        given: string;
        spent: string;
        balance: string;
        byCategory: Record<string, string>;
      }
    | undefined
  >();
  const [form, setForm] = useState<Form | undefined>(() =>
    shortcut?.action
      ? {
          action: shortcut.action,
          id: Crypto.randomUUID(),
          values: {
            date: shortcut.date ?? dateToday(),
            site: workspace.site_id ?? shortcut.site ?? "",
            method: "CASH",
          },
        }
      : undefined,
  );
  const [checked, setChecked] = useState(false);
  const [checkedBill, setCheckedBill] = useState(false);
  const [tab, setTab] = useState<Tab | undefined>(shortcut?.view);
  const [showBalance, setShowBalance] = useState(false);
  const [approvalFilter, setApprovalFilter] = useState("PENDING");
  const [entry, setEntry] = useState<Entry>();
  const [expense, setExpense] = useState<Request>();
  const [showBill, setShowBill] = useState(false);
  const [period, setPeriod] = useState<Period>();
  const [periodDraft, setPeriodDraft] = useState<Period>();
  const [checkedPeriod, setCheckedPeriod] = useState(false);
  const [from, setFrom] = useState(() => `${dateToday().slice(0, 7)}-01`);
  const [to, setTo] = useState(dateToday);
  const [bill, setBill] = useState<{
    total: string;
    rows: { id: string; name: string; rate: string | null; paid: string }[];
  }>();

  const scopedSite =
    role === "owner" ? (site === "all" ? undefined : site) : (site ?? workspace.site_id);
  const key = ["money", account, grant, scopedSite, period?.from, period?.to];
  const query = useInfiniteQuery({
    queryKey: key,
    initialPageParam: null as { date: string; id: string } | null,
    queryFn: ({ signal, pageParam }) =>
      queryRpc<MoneyPage>(
        "money_snapshot_period",
        {
          p_grant: grant,
          p_site: scopedSite,
          p_vendor: null,
          p_before: pageParam?.date ?? null,
          p_before_id: pageParam?.id ?? null,
          p_from: period?.from ?? null,
          p_to: period?.to ?? null,
        },
        signal,
      ),
    getNextPageParam: (page) => {
      const last = page.entries.at(-1);
      return page.entries.length === 40 && last
        ? { date: last.business_date, id: last.id }
        : undefined;
    },
  });
  const data = query.data?.pages[0];
  const vendorLedger = useQuery({
    queryKey: ["money-vendor-ledger", account, grant, scopedSite, vendorId],
    enabled: Boolean(vendorId && desk),
    queryFn: ({ signal }) =>
      queryRpc<VendorLedger>(
        "money_vendor_ledger",
        { p_grant: grant, p_site: scopedSite ?? null, p_vendor: vendorId },
        signal,
      ),
  });
  const rollup = useQuery({
    queryKey: ["money-rollup", account, grant, scopedSite],
    enabled: Boolean(data && tab === "rollup" && desk),
    queryFn: ({ signal }) =>
      queryRpc<
        {
          id: string;
          name: string;
          role: Role;
          received: string;
          given: string;
          spent: string;
          balance: string;
          byCategory: Record<string, string>;
        }[]
      >("money_rollup", { p_grant: grant, p_site: scopedSite ?? null }, signal),
  });
  const expenseSite = form?.action === "decide_expense" ? expense?.site_id : form?.values.site;
  const { fieldRef, focusInvalid } = useFieldFocus();
  const [dirtyForm, setDirty] = useState(false);
  const sitePolicy = useQuery({
    queryKey: ["expense-policy", account, grant, expenseSite],
    enabled: Boolean(
      expenseSite &&
      expenseSite !== scopedSite &&
      form &&
      ["expense_request", "direct_expense", "decide_expense"].includes(form.action),
    ),
    queryFn: ({ signal }) =>
      queryRpc<ExpensePolicy>(
        "expense_policy_for_site",
        { p_grant: grant, p_site: expenseSite },
        signal,
      ),
  });
  const feedback = (
    <>
      {job.error ? <Copy error>{job.error}</Copy> : null}
      {job.message ? <Copy announce>{job.message}</Copy> : null}
      {job.busy ? <Loading /> : null}
    </>
  );
  function start(action: Action, values: Record<string, string> = {}) {
    job.resetFeedback();
    setDirty(false);
    setChecked(false);
    setForm({
      action,
      id: Crypto.randomUUID(),
      values: {
        date: data?.businessDate ?? dateToday(),
        site:
          workspace.site_id ??
          (site && site !== "all"
            ? site
            : site === "all"
              ? ""
              : data?.sites.length === 1
                ? (data.sites[0]?.id ?? "")
                : ""),
        method: "CASH",
        ...values,
      },
    });
  }
  function openTab(next: Tab) {
    setPeriod(undefined);
    setPeriodDraft(undefined);
    setApprovalFilter("PENDING");
    setVendorId(undefined);
    setTab(next);
  }

  if (!data)
    return (
      <Screen title="Khata" onBack={onBack} refresh={queryRefresh(query)}>
        {query.error ? (
          <Copy error>{query.error.message}</Copy>
        ) : query.isPaused ? (
          <Copy>Reconnect to load Khata.</Copy>
        ) : (
          <Loading label="Loading Khata" skeleton />
        )}
      </Screen>
    );

  const ownerSitePicker =
    role === "owner" && data.sites.length > 0 ? (
      <FilterChips
        label="Site"
        choices={[
          { id: "all", name: "All sites" },
          ...data.sites.map(({ id, name }) => ({ id, name })),
        ]}
        value={site ?? "all"}
        onChange={setSite}
      />
    ) : null;

  function closeBill() {
    setShowBill(false);
    setBill(undefined);
    setCheckedBill(false);
    job.resetFeedback();
  }
  if (showBill)
    return (
      <Screen title="Salary bill" parent="Khata / Salary" onBack={job.busy ? undefined : closeBill}>
        {ownerSitePicker}
        <DatePeriod
          from={from}
          to={to}
          showErrors={checkedBill}
          limit={367}
          onChange={(nextFrom, nextTo) => {
            job.resetFeedback();
            setFrom(nextFrom);
            setTo(nextTo);
            setBill(undefined);
          }}
        />
        {feedback}
        <Button
          title="Show bill"
          disabled={job.busy}
          onPress={() => {
            setCheckedBill(true);
            if (dateError(from) || dateError(to) || periodError(from, to, 367)) return;
            job.run(async () => {
              setBill(
                await queryRpc("salary_bill", {
                  p_grant: grant,
                  p_site: scopedSite ?? null,
                  p_from: from,
                  p_to: to,
                }),
              );
            });
          }}
        />
        {bill ? (
          <>
            <Metric label="Total paid" value={rupees(bill.total)} category="money" />
            <Panel title="Salary breakdown">
              {bill.rows.map((row) => (
                <RecordRow
                  key={row.id}
                  title={row.name}
                  subtitle={row.rate ? rupees(row.rate) + " daily rate" : undefined}
                  category="people"
                  amount={rupees(row.paid)}
                />
              ))}
            </Panel>
          </>
        ) : null}
      </Screen>
    );

  if (periodDraft)
    return (
      <Screen
        title="Filter money history"
        parent="Khata"
        appearance="form"
        onBack={() => setPeriodDraft(undefined)}
      >
        {ownerSitePicker}
        <DatePeriod
          from={periodDraft.from}
          to={periodDraft.to}
          limit={367}
          showErrors={checkedPeriod}
          today={data.businessDate}
          onChange={(from, to) => setPeriodDraft({ from, to })}
        />
        <Button
          title="Apply period"
          onPress={() => {
            setCheckedPeriod(true);
            if (
              dateError(periodDraft.from) ||
              dateError(periodDraft.to) ||
              periodError(periodDraft.from, periodDraft.to, 367)
            )
              return;
            setPeriod(periodDraft);
            setPeriodDraft(undefined);
          }}
        />
      </Screen>
    );

  if (form) {
    const { action, id, values } = form;
    const expenseForm = action === "expense_request" || action === "direct_expense";
    const fixedTransferSlice =
      action === "transfer" && ["give", "receive", "salary"].includes(tab ?? "");
    const policy = sitePolicy.data ?? data.expensePolicy;
    const eligibleVendors = data.vendors.filter(
      (item) => !item.siteId || !values.site || item.siteId === values.site,
    );
    const categories =
      policy?.categories.filter((category) => category.enabled) ?? expenseCategories;
    const subcategories =
      policy?.subcategories.filter((item) => item.category === values.category) ?? [];
    const payment =
      expenseForm && (policy?.vendorCredit === false || eligibleVendors.length === 0)
        ? "CASH"
        : values.method;
    const amountIssue = moneyAmountError(values.amount);
    const exactAmount = amountIssue ? undefined : toPaise(values.amount!);
    const overSupervisorLimit = Boolean(
      action === "direct_expense" &&
      role === "supervisor" &&
      policy &&
      exactAmount &&
      BigInt(exactAmount) > BigInt(policy.supervisorDirectLimitPaise),
    );
    const effectiveAction = overSupervisorLimit ? "expense_request" : action;
    const noteRequired =
      action === "direct_expense" && values.category === "MISC" && policy?.showNote !== false;
    const isCappedRequest =
      effectiveAction === "expense_request" && (role === "worker" || role === "driver");
    const window = isCappedRequest
      ? policy?.requestBackdateDays
      : role !== "owner" && role !== "accountant"
        ? policy?.roleBackdateDays[role]
        : undefined;
    const transferWindow = action === "transfer" ? (role === "owner" ? 7 : 2) : undefined;
    const loadingPolicy = Boolean(
      expenseSite &&
      expenseSite !== scopedSite &&
      (expenseForm || action === "decide_expense") &&
      !sitePolicy.data,
    );
    const set = (key: string, value: string) => {
      setDirty(true);
      job.resetFeedback();
      const next = { ...values, [key]: value };
      if (key === "site") {
        delete next.recipient;
        delete next.person;
        if (expenseForm) {
          delete next.vendor;
          delete next.category;
          delete next.subcategory;
          next.method = "CASH";
        }
      }
      if (action === "transfer" && (key === "kind" || key === "decision")) delete next.recipient;
      if (expenseForm && key === "method" && value !== "VENDOR_CREDIT") delete next.vendor;
      if (key === "category") delete next.subcategory;
      setForm({ action, id, values: next });
    };
    const needsMoney = [
      "expense_request",
      "direct_expense",
      "transfer",
      "vendor_payment",
      "salary_rate",
    ].includes(action);
    const siteFieldActions = [
      "direct_expense",
      "transfer",
      "vendor",
      "vendor_payment",
      "salary_rate",
    ];
    const showSite = siteFieldActions.includes(action);
    const chooseSite = showSite && !workspace.site_id;
    const rank = moneyRank[role];
    const recipients = data.staff.filter((item) => {
      if (values.site && item.siteId && item.siteId !== values.site) return false;
      if (values.kind === "WORK" && (item.role === "supervisor" || role === "supervisor"))
        return false;
      if (values.decision === "RETURN") return rank !== moneyRank[item.role];
      return rank > moneyRank[item.role];
    });
    const methodInput =
      (action === "transfer" && values.kind !== "WORK") ||
      (expenseForm && policy?.vendorCredit !== false && eligibleVendors.length > 0);
    const errors: Record<string, string | undefined> = {
      amount: needsMoney
        ? (amountIssue ??
          (isCappedRequest &&
          policy &&
          exactAmount &&
          BigInt(exactAmount) > BigInt(policy.requestCapPaise)
            ? `Your limit is ${rupees(policy.requestCapPaise)} per request.`
            : undefined))
        : undefined,
      date: needsMoney
        ? action === "salary_rate"
          ? dateError(values.date)
          : businessDateError(values.date, role, {
              today: data.businessDate,
              window: expenseForm ? window : transferWindow,
            })
        : undefined,
      name:
        ["vendor", "vendor_edit"].includes(action) &&
        (!values.name?.trim() || values.name.trim().length > 120)
          ? "Enter a vendor name of up to 120 characters."
          : undefined,
      site:
        ["direct_expense", "vendor_payment", "salary_rate"].includes(action) && !values.site
          ? "Choose a site."
          : undefined,
      category:
        expenseForm && !categories.some((category) => category.id === values.category)
          ? "Choose an enabled expense category."
          : undefined,
      vendor:
        (action === "vendor_payment" || payment === "VENDOR_CREDIT") &&
        !eligibleVendors.some((vendor) => vendor.id === values.vendor)
          ? "Choose an available vendor."
          : undefined,
      recipient:
        action === "transfer" && !recipients.some((person) => person.id === values.recipient)
          ? "Choose an eligible person."
          : undefined,
      person:
        action === "salary_rate" &&
        !data.people.some((person) => person.id === values.person && person.siteId === values.site)
          ? "Choose a person assigned to this site."
          : undefined,
      kind:
        ["transfer", "vendor_payment"].includes(action) && !values.kind
          ? "Choose a transaction type."
          : undefined,
      decision: action === "review" && !values.decision ? "Choose a review outcome." : undefined,
      note:
        noteRequired && !values.note?.trim()
          ? "Say what this expense is."
          : (action === "void" || ["FLAGGED", "REJECTED"].includes(values.decision ?? "")) &&
              !values.note?.trim()
            ? "Enter a reason."
            : (values.note?.trim().length ?? 0) > 2000
              ? "Keep notes to 2,000 characters."
              : undefined,
    };
    const field = (key: string, label: string) => (
      <Field
        ref={fieldRef(key)}
        label={label}
        keyboardType={key === "phone" ? "phone-pad" : "default"}
        value={values[key] ?? ""}
        onChangeText={(value) => set(key, value)}
        error={checked ? errors[key] : undefined}
      />
    );
    const pick = (key: string, title: string, items: Choice[]) => (
      <Choices
        title={title}
        items={items}
        value={values[key]}
        onChange={(value) => set(key, value)}
        error={checked ? errors[key] : undefined}
      />
    );
    function closeForm() {
      setForm(undefined);
      if (action === "vendor_payment" && vendorId) setVendorPage("detail");
      job.resetFeedback();
    }
    const saveTitle =
      action === "void"
        ? "Confirm void"
        : overSupervisorLimit
          ? "Send for approval"
          : action === "direct_expense"
            ? "Save expense"
            : action === "expense_request"
              ? "Send request"
              : action === "vendor"
                ? "Add vendor"
                : action === "vendor_payment"
                  ? "Save payment"
                  : action === "transfer"
                    ? "Save entry"
                    : action === "decide_expense"
                      ? values.decision === "REJECTED"
                        ? "Reject"
                        : values.decision === "CANCELLED"
                          ? "Withdraw"
                          : "Approve"
                      : action === "review"
                        ? values.decision === "FLAGGED"
                          ? "Flag"
                          : "Verify"
                        : action === "salary_rate"
                          ? "Save rate"
                          : "Save";
    const saveAction = (
      <Button
        title={job.busy ? "Saving…" : saveTitle}
        busy={job.busy}
        variant={
          action === "void" || values.decision === "REJECTED" || values.decision === "FLAGGED"
            ? "danger"
            : "primary"
        }
        disabled={loadingPolicy}
        onPress={() => {
          setChecked(true);
          if (Object.values(errors).some(Boolean)) {
            focusInvalid(errors);
            return;
          }
          job.run(async () => {
            const { amount, ...rest } = values;
            const payload: Record<string, unknown> = Object.fromEntries(
              Object.entries(rest).filter(([, value]) => value !== ""),
            );
            if (amount) payload.amountPaise = toPaise(amount);
            if (action === "transfer" && values.kind !== "WORK") payload.decision = "GIVE";
            if (expenseForm) {
              payload.method = payment || "CASH";
              if (payment !== "VENDOR_CREDIT") delete payload.vendor;
              if (policy?.showNote === false) delete payload.note;
              if (!subcategories.some((item) => item.name === values.subcategory))
                delete payload.subcategory;
            }
            await queryRpc<string>("money_save", {
              p_grant: grant,
              p_action: effectiveAction,
              p_id: id,
              p_data: payload,
            });
            setForm(undefined);
            setEntry(undefined);
            setExpense(undefined);
            if (action === "vendor_payment" && vendorId) setVendorPage("detail");
            await Promise.all([
              cache.invalidateQueries({ queryKey: ["money", account] }),
              cache.invalidateQueries({ queryKey: ["money-vendor-ledger", account] }),
              cache.invalidateQueries({ queryKey: ["fuel-vendors", account] }),
              cache.invalidateQueries({ queryKey: ["home", account] }),
            ]);
            return overSupervisorLimit ? "Expense request submitted." : "Saved.";
          });
        }}
      />
    );
    const formTitle =
      action === "vendor_payment" && vendorId
        ? "Record a payment"
        : action === "transfer" && tab === "give"
          ? "Give money (work cash)"
          : action === "transfer" && tab === "receive"
            ? "Receive money (work cash)"
            : action === "transfer" && tab === "salary"
              ? "Give salary"
              : labels[action];
    return (
      <Screen
        title={formTitle}
        parent={
          vendorId
            ? `Khata / Vendors / ${data.vendors.find((item) => item.id === vendorId)?.name ?? "Vendor"}`
            : "Khata"
        }
        appearance="form"
        onBack={closeForm}
        navigationDisabled={job.busy}
        unsaved={dirtyForm}
        footer={saveAction}
      >
        {ownerSitePicker}
        <Panel
          category={
            action === "vendor" || action === "vendor_edit" || action === "vendor_payment"
              ? "vendors"
              : "money"
          }
        >
          {showSite ? (
            chooseSite && action === "vendor" ? (
              pick("site", "Site", [option("", "Company-wide"), ...data.sites])
            ) : (
              <SiteField
                items={data.sites}
                value={values.site}
                onChange={(value) => set("site", value)}
                error={checked ? errors.site : undefined}
              />
            )
          ) : null}
          {["vendor", "vendor_edit"].includes(action) ? (
            <>
              {field("name", "Vendor name")}
              {field("phone", "Phone (optional)")}
              {field("sells", "Supplies (optional)")}
            </>
          ) : null}
          {action === "khata_access" ? (
            <Copy>
              {values.enabled === "true" ? "Enable" : "Disable"} new Khata requests and eligible
              money receipts for this staff member.
            </Copy>
          ) : null}
          {action === "decide_expense" && expense ? (
            <Copy>
              {rupees(expense.amount_paise)} · {words(expense.category)} ·{" "}
              {words(values.decision ?? "")}
            </Copy>
          ) : null}
          {action === "review"
            ? pick("decision", "Review outcome", [
                option("VERIFIED", "Verify"),
                option("FLAGGED", "Flag"),
              ])
            : null}
          {action === "void" ? (
            <Copy>The entry will be excluded from balances. Its audit record stays available.</Copy>
          ) : null}
          {expenseForm ? pick("category", "Category", categories) : null}
          {expenseForm && subcategories.length
            ? pick("subcategory", "Subcategory (optional)", [
                option("", "None"),
                ...subcategories.map((item) => option(item.name)),
              ])
            : null}
          {action === "decide_expense" && values.decision === "APPROVED"
            ? pick("category", "Final category", [
                option("", "Use requested category"),
                ...categories,
              ])
            : null}
          {action === "salary_rate"
            ? pick(
                "person",
                "Person",
                data.people.filter((item) => item.siteId === values.site),
              )
            : null}
          {action === "transfer" ? (
            <>
              {!fixedTransferSlice
                ? pick(
                    "kind",
                    "Money type",
                    desk
                      ? [
                          option("WORK", "Work cash"),
                          option("SALARY", "Salary"),
                          option("PERSONAL", "Personal"),
                        ]
                      : [option("WORK", "Work cash")],
                  )
                : null}
              {values.kind === "WORK"
                ? pick("decision", "Direction", [
                    option("GIVE", "Give cash"),
                    option("RETURN", "Record returned cash"),
                  ])
                : null}
              {pick(
                "recipient",
                "Other person",
                recipients.map((item) =>
                  option(item.id, `${item.name} · ${roleLabels[item.role]}`),
                ),
              )}
            </>
          ) : null}
          {action === "vendor_payment"
            ? pick("kind", "Direction", [
                option("VENDOR_PAYMENT", "Pay vendor"),
                option("VENDOR_RECEIPT", "Receive from vendor"),
              ])
            : null}
          {methodInput
            ? pick(
                "method",
                expenseForm ? "Paid by" : "Given via",
                expenseForm
                  ? [option("CASH", "Cash"), option("VENDOR_CREDIT", "On credit at Vendor")]
                  : [option("CASH", "Cash"), option("UPI_BANK", "UPI / Bank")],
              )
            : null}
          {action === "vendor_payment" || payment === "VENDOR_CREDIT"
            ? pick("vendor", expenseForm ? "Shop" : "Vendor", eligibleVendors)
            : null}
          {needsMoney ? (
            <>
              <Amount
                inputRef={fieldRef("amount")}
                title={action === "salary_rate" ? "Daily rate (₹)" : "Amount (₹)"}
                value={values.amount ?? ""}
                onChange={(value) => set("amount", value)}
                error={checked ? errors.amount : undefined}
              />
              <BusinessDate
                inputRef={fieldRef("date")}
                label={action === "salary_rate" ? "Effective date" : "Date"}
                value={values.date ?? ""}
                today={data.businessDate}
                window={expenseForm ? window : transferWindow}
                onChange={(value) => set("date", value)}
                error={checked ? errors.date : undefined}
              />
            </>
          ) : null}
          {!["vendor", "vendor_edit", "salary_rate", "khata_access"].includes(action) &&
          (!expenseForm || policy?.showNote !== false) ? (
            <Field
              label={noteRequired ? "Remark (required)" : "Remark (optional)"}
              placeholder="Anything to add?"
              value={values.note ?? ""}
              maxLength={2000}
              onChangeText={(value) => set("note", value)}
              error={checked ? errors.note : undefined}
            />
          ) : null}
          {overSupervisorLimit ? (
            <Copy>This expense exceeds your direct limit and will be submitted for approval.</Copy>
          ) : null}
          {loadingPolicy && !sitePolicy.error ? <Loading /> : null}
          {sitePolicy.error ? (
            <>
              <Copy error>{sitePolicy.error.message}</Copy>
              <Button
                title="Retry site settings"
                onPress={() => {
                  void sitePolicy.refetch();
                }}
              />
            </>
          ) : null}
          {feedback}
        </Panel>
      </Screen>
    );
  }

  if (expense)
    return (
      <Screen
        title="Expense request"
        parent="Khata / Expense requests"
        onBack={() => setExpense(undefined)}
      >
        {ownerSitePicker}
        <Metric
          label={words(expense.category) + " · " + words(expense.status)}
          value={rupees(expense.amount_paise)}
          category="money"
        />
        <ViewProof grant={grant} kind="request" record={expense.id} />
        <Copy>
          {expense.business_date} · {expense.method === "VENDOR_CREDIT" ? "Vendor credit" : "Cash"}
          {expense.subcategory ? " · " + expense.subcategory : ""}
        </Copy>
        {expense.bill_no ? <Copy>Bill number {expense.bill_no}</Copy> : null}
        {expense.vendor_id ? (
          <Copy>
            {data.vendors.find((v) => v.id === expense.vendor_id)?.name ?? "Vendor credit"}
          </Copy>
        ) : null}
        {expense.note ? <Copy>{expense.note}</Copy> : null}
        {expense.decision_note ? <Copy>{expense.decision_note}</Copy> : null}
        {expense.status === "PENDING" && desk && expense.can_decide ? (
          <>
            <Button
              title="Approve and verify"
              onPress={() => start("decide_expense", { request: expense.id, decision: "APPROVED" })}
            />
            <Button
              title="Reject"
              variant="danger"
              onPress={() => start("decide_expense", { request: expense.id, decision: "REJECTED" })}
            />
          </>
        ) : null}
        {expense.status === "PENDING" && expense.own ? (
          <Button
            title="Withdraw"
            variant="secondary"
            onPress={() => start("decide_expense", { request: expense.id, decision: "CANCELLED" })}
          />
        ) : null}
      </Screen>
    );

  if (entry)
    return (
      <Screen title="Ledger entry" parent="Khata" onBack={() => setEntry(undefined)}>
        {ownerSitePicker}
        <Metric
          label={words(entry.kind) + " · " + words(entry.state)}
          value={rupees(entry.amount_paise)}
          category="khata"
        />
        <Copy>
          {entry.business_date}
          {entry.category ? ` · ${words(entry.category)}` : ""}
        </Copy>
        {entry.kind === "EXPENSE" ? (
          <ViewProof grant={grant} kind="expense" record={entry.id} />
        ) : null}
        {["WORK", "SALARY", "PERSONAL"].includes(entry.kind) ? (
          <ViewProof grant={grant} kind="transfer" record={entry.id} />
        ) : null}
        {entry.method === "VENDOR_CREDIT" ? (
          <Copy>
            Vendor credit {data.vendors.find((v) => v.id === entry.vendor_id)?.name ?? ""}
          </Copy>
        ) : null}
        {entry.subcategory ? <Copy>{entry.subcategory}</Copy> : null}
        {entry.bill_no ? <Copy>Bill number {entry.bill_no}</Copy> : null}
        {entry.note ? <Copy>{entry.note}</Copy> : null}
        {entry.review_note ? <Copy>{entry.review_note}</Copy> : null}
        {!["VERIFIED", "VOID"].includes(entry.state) && reviewer ? (
          <Button
            title="Review"
            onPress={() => start("review", { entry: entry.id, decision: "VERIFIED" })}
          />
        ) : null}
        {!["VERIFIED", "VOID"].includes(entry.state) && ["owner", "site_manager"].includes(role) ? (
          <Button
            title="Void entry"
            variant="danger"
            onPress={() => start("void", { entry: entry.id })}
          />
        ) : null}
      </Screen>
    );

  const vendor = data.vendors.find((item) => item.id === vendorId);
  const entries = query.data?.pages.flatMap((page) => page.entries) ?? [];
  const visibleEntries = entries.filter((row) => {
    if (tab === "give") return row.kind === "WORK" && row.from_grant === grant;
    if (tab === "receive") return row.kind === "WORK" && row.to_grant === grant;
    if (tab === "salary") return row.kind === "SALARY" && row.from_grant === grant;
    if (tab === "expense")
      return row.kind === "EXPENSE" && row.business_date >= daysAgo(6, data.businessDate);
    if (tab === "verify")
      return approvalFilter === "ALL"
        ? row.state === "PENDING" || row.state === "FLAGGED"
        : row.state === approvalFilter;
    if (tab === "taken") return ["SALARY", "PERSONAL"].includes(row.kind) && row.to_grant === grant;
    if (tab === "vendors") return false;
    if (tab === "ledger") return true;
    return false;
  });
  const canAddExpense =
    ["owner", "site_manager"].includes(role) || (role === "supervisor" && data.khataEnabled);
  if (!tab)
    return (
      <Screen
        title="Khata"
        eyebrow={workspace.site_name ?? workspace.company_name}
        onBack={onBack}
        refresh={queryRefresh(query)}
      >
        {feedback}
        {query.error ? <Copy error>{query.error.message}</Copy> : null}
        {ownerSitePicker}
        <Panel category="khata">
          <View
            style={{
              minHeight: 48,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Text
              accessibilityRole="header"
              style={{ color: "#101828", fontSize: 17, lineHeight: 24, fontWeight: "700" }}
            >
              {role === "supervisor" ? "Reported spend" : "Cash with me"}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={showBalance ? "Hide all Khata amounts" : "Show all Khata amounts"}
              accessibilityState={{ selected: showBalance }}
              onPress={() => setShowBalance((visible) => !visible)}
              style={{ width: 56, height: 56, alignItems: "center", justifyContent: "center" }}
            >
              <Icon name={showBalance ? "eye-slash" : "eye"} size={22} color="#163a63" />
            </Pressable>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 10, paddingRight: 8 }}
          >
            {(
              [
                [
                  role === "supervisor" ? "Reported spend" : "Balance",
                  role === "supervisor" ? data.balance.spent : data.balance.balance,
                ],
                ["Received", data.balance.received],
                ["Spent", data.balance.spent],
                ["Given", data.balance.given],
              ] as const
            ).map(([label, amount]) => (
              <Pressable
                key={label}
                accessibilityRole="button"
                accessibilityLabel={
                  showBalance
                    ? `${label}, ${rupees(amount)}`
                    : `${label}, amount hidden. Tap to show all Khata amounts.`
                }
                accessibilityHint={showBalance ? undefined : "Reveals all amounts in this summary"}
                onPress={() => {
                  if (!showBalance) setShowBalance(true);
                }}
                style={{
                  width: 154,
                  minHeight: 112,
                  padding: 12,
                  borderWidth: 1,
                  borderColor: "#dbe2ee",
                  borderRadius: 10,
                  backgroundColor: "#f8faff",
                  justifyContent: "space-between",
                }}
              >
                <Text style={{ color: "#3d4759", fontSize: 14, lineHeight: 20, fontWeight: "600" }}>
                  {label}
                </Text>
                <Text
                  accessibilityLabel={showBalance ? undefined : "Amount hidden"}
                  style={{
                    width: "100%",
                    color: "#101828",
                    fontSize: 18,
                    lineHeight: 26,
                    fontWeight: "700",
                    fontVariant: ["tabular-nums"],
                  }}
                  adjustsFontSizeToFit={showBalance}
                  minimumFontScale={0.85}
                  numberOfLines={2}
                >
                  {showBalance ? rupees(amount) : "••••••"}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </Panel>
        {role === "supervisor" ? (
          <Copy>
            You are not given work cash to hold. This figure is what you spent on approved requests.
          </Copy>
        ) : null}
        {role === "owner" && data.sites.length === 0 ? (
          <EmptyState
            category="sites"
            title="Create a site first"
            detail="Khata is kept per site. Add a site from Company admin to start recording money."
          />
        ) : (
          <Panel title="Money" category="money">
            {desk ? (
              <>
                <SectionLink
                  title="Give money (work cash)"
                  subtitle="Hand cash down for site work"
                  category="money"
                  icon="arrow-up-right"
                  onPress={() => openTab("give")}
                />
                <SectionLink
                  title="Receive money (work cash)"
                  subtitle="Record cash returned to you"
                  category="money"
                  icon="arrow-down-right"
                  onPress={() => openTab("receive")}
                />
                <SectionLink
                  title="Give salary"
                  subtitle="Payments, daily rates and salary bills"
                  category="people"
                  icon="wallet"
                  onPress={() => openTab("salary")}
                />
                <SectionLink
                  title="Who holds what"
                  subtitle="Work cash balance by person"
                  category="khata"
                  icon="notebook"
                  onPress={() => openTab("rollup")}
                />
                {canAddExpense ? (
                  <SectionLink
                    title="Expense entry"
                    subtitle="Record a direct site expense"
                    category="money"
                    icon="receipt"
                    onPress={() => openTab("expense")}
                  />
                ) : null}
                <SectionLink
                  title="Approvals"
                  subtitle={
                    data.requests.some((record) => record.status === "PENDING")
                      ? `${data.requests.filter((record) => record.status === "PENDING").length} pending`
                      : "Decide expense requests"
                  }
                  category="money"
                  icon="clock"
                  onPress={() => openTab("approvals")}
                />
                {role === "accountant" ? (
                  <SectionLink
                    title="Verification"
                    subtitle="Review pending and flagged entries"
                    category="money"
                    icon="check-circle"
                    onPress={() => openTab("verify")}
                  />
                ) : null}
                <SectionLink
                  title="Vendors"
                  subtitle="Shop accounts and payments"
                  category="vendors"
                  icon="storefront"
                  onPress={() => openTab("vendors")}
                />
              </>
            ) : (
              <>
                <SectionLink
                  title="New expense request"
                  subtitle={
                    data.khataEnabled
                      ? "Request money for site work"
                      : "Khata requests are disabled for your role"
                  }
                  category="money"
                  icon="receipt"
                  disabled={!data.khataEnabled}
                  onPress={() => start("expense_request")}
                />
                <SectionLink
                  title="My requests"
                  subtitle={
                    data.requests.some((record) => record.status === "PENDING")
                      ? `${data.requests.filter((record) => record.status === "PENDING").length} pending`
                      : "View request history"
                  }
                  category="money"
                  icon="clock"
                  onPress={() => openTab("requests")}
                />
                <SectionLink
                  title="Money I've taken"
                  subtitle="Salary and personal money received"
                  category="people"
                  icon="wallet"
                  onPress={() => openTab("taken")}
                />
              </>
            )}
          </Panel>
        )}
        {onInsights && ["owner", "site_manager"].includes(role) ? (
          <Panel title="More analysis" category="reports">
            <SectionLink
              title="Money insights & charts"
              subtitle="Day-by-day money, balances and expense breakdowns"
              category="reports"
              icon="chart-bar"
              onPress={onInsights}
            />
          </Panel>
        ) : null}
      </Screen>
    );

  const tabTitles: Record<Tab, string> = {
    give: "Give money (work cash)",
    receive: "Receive money (work cash)",
    salary: "Give salary",
    rollup: "Who holds what",
    expense: "Expense entry",
    approvals: "Approvals",
    vendors: "Vendors",
    verify: "Verification",
    ledger: "Ledger",
    requests: "My requests",
    taken: "Money I've taken",
  };
  const title = tabTitles[tab];
  const showEntries = [
    "ledger",
    "give",
    "receive",
    "salary",
    "expense",
    "verify",
    "taken",
  ].includes(tab);
  return (
    <Screen
      title={
        vendor ? (vendorPage === "history" ? `${vendor.name} · Full history` : vendor.name) : title
      }
      parent={
        vendor ? `Khata / Vendors${vendorPage === "detail" ? "" : " / " + vendor.name}` : "Khata"
      }
      refresh={queryRefresh(query)}
      list={
        showEntries
          ? {
              data: visibleEntries,
              renderItem: (item) => {
                const counterparty = item.from_grant === grant ? item.to_grant : item.from_grant;
                const person = data.staff.find(
                  (staffMember) => staffMember.id === counterparty,
                )?.name;
                const title =
                  item.kind === "WORK"
                    ? tab === "receive"
                      ? "Cash returned"
                      : "Work cash given"
                    : item.kind === "EXPENSE"
                      ? words(item.category ?? "expense")
                      : words(item.kind);
                return (
                  <Panel>
                    <RecordRow
                      title={title}
                      subtitle={[item.business_date, person].filter(Boolean).join(" · ")}
                      category="khata"
                      amount={rupees(item.amount_paise)}
                      status={item.state}
                      onPress={() => setEntry(item)}
                    />
                  </Panel>
                );
              },
              footer: query.hasNextPage ? (
                <Button
                  title={query.isFetchingNextPage ? "Loading more…" : "Load more"}
                  variant="secondary"
                  busy={query.isFetchingNextPage}
                  disabled={query.isFetching && !query.isFetchingNextPage}
                  onPress={() => {
                    void query.fetchNextPage();
                  }}
                />
              ) : visibleEntries.length ? (
                <Copy>End of history</Copy>
              ) : undefined,
            }
          : undefined
      }
      onBack={
        vendor
          ? vendorPage === "detail"
            ? () => setVendorId(undefined)
            : () => setVendorPage("detail")
          : rollupPerson
            ? () => setRollupPerson(undefined)
            : () => setTab(undefined)
      }
    >
      {feedback}
      {query.error ? <Copy error>{query.error.message}</Copy> : null}
      {ownerSitePicker}
      {!workspace.site_id && role !== "owner" && data.sites.length > 1 ? (
        <Choices
          title="Site filter"
          items={[option("all", "All sites"), ...data.sites]}
          value={site ?? "all"}
          onChange={(value) => setSite(value === "all" ? undefined : value)}
        />
      ) : null}
      {["give", "receive", "salary", "ledger"].includes(tab) || vendor ? (
        <Choices
          title="History period"
          items={[
            option("all", "All dates"),
            option("2", "Last 2 days"),
            option("7", "Last 7 days"),
            option("custom", "Custom dates"),
          ]}
          value={
            !period
              ? "all"
              : period.to === data.businessDate && period.from === daysAgo(1, data.businessDate)
                ? "2"
                : period.to === data.businessDate && period.from === daysAgo(6, data.businessDate)
                  ? "7"
                  : "custom"
          }
          onChange={(choice) => {
            if (choice === "all") setPeriod(undefined);
            else if (choice === "custom") {
              setCheckedPeriod(false);
              setPeriodDraft(
                period ?? { from: daysAgo(6, data.businessDate), to: data.businessDate },
              );
            } else
              setPeriod({
                from: daysAgo(Number(choice) - 1, data.businessDate),
                to: data.businessDate,
              });
          }}
        />
      ) : null}
      {tab === "give" ? (
        <Panel title="Give money (work cash)" category="money">
          <Copy>Hand cash down to an eligible person for site work.</Copy>
          <Button
            title="Give money"
            icon="arrow-up-right"
            onPress={() => start("transfer", { kind: "WORK", decision: "GIVE" })}
          />
        </Panel>
      ) : null}
      {tab === "receive" ? (
        <Panel title="Receive money (work cash)" category="money">
          <Copy>Record work cash returned to you by an eligible person.</Copy>
          <Button
            title="Record returned cash"
            icon="arrow-down-right"
            onPress={() => start("transfer", { kind: "WORK", decision: "RETURN" })}
          />
        </Panel>
      ) : null}
      {tab === "expense" ? (
        <Panel title="Expense" category="money">
          <Copy>New expense entry · Last 7 days</Copy>
          <Button title="New expense entry" icon="plus" onPress={() => start("direct_expense")} />
        </Panel>
      ) : null}
      {tab === "approvals" || tab === "requests" ? (
        <>
          <Choices
            title="Request status"
            items={[
              option("PENDING", "Pending"),
              option("APPROVED", "Approved"),
              option("REJECTED", "Rejected"),
              option("ALL", "All"),
            ]}
            value={approvalFilter}
            onChange={setApprovalFilter}
          />
          {tab === "requests" && !desk && data.khataEnabled ? (
            <Button title="New expense request" onPress={() => start("expense_request")} />
          ) : null}
          {tab === "requests" && !desk && !data.khataEnabled ? (
            <Copy>Expense requests are disabled for this role.</Copy>
          ) : null}
          <Panel title={tab === "approvals" ? "Expense requests" : "My requests"}>
            {data.requests.filter(
              (item) => approvalFilter === "ALL" || item.status === approvalFilter,
            ).length === 0 ? (
              <EmptyState category="money" title="No matching requests" />
            ) : null}
            {data.requests
              .filter((item) => approvalFilter === "ALL" || item.status === approvalFilter)
              .map((item) => (
                <RecordRow
                  key={item.id}
                  title={words(item.category)}
                  subtitle={item.business_date}
                  category="money"
                  amount={rupees(item.amount_paise)}
                  status={item.status}
                  onPress={() => setExpense(item)}
                />
              ))}
          </Panel>
          {tab === "requests" && ["owner", "site_manager"].includes(role)
            ? data.staff
                .filter((item) => ["worker", "driver", "supervisor"].includes(item.role))
                .map((item) => (
                  <Button
                    key={item.id}
                    title={`${item.khataEnabled ? "Disable" : "Enable"} Khata for ${item.name}`}
                    variant="secondary"
                    onPress={() =>
                      start("khata_access", { staff: item.id, enabled: String(!item.khataEnabled) })
                    }
                  />
                ))
            : null}
        </>
      ) : null}
      {tab === "rollup" && rollupPerson ? (
        <Panel title={rollupPerson.name} category="khata">
          <Copy>{roleLabels[rollupPerson.role]} · Work cash</Copy>
          <Metric label="Balance held" value={rupees(rollupPerson.balance)} category="khata" />
          <Metric label="Received" value={rupees(rollupPerson.received)} category="money" />
          <Metric label="Given" value={rupees(rollupPerson.given)} category="money" />
          <Metric label="Cash spent" value={rupees(rollupPerson.spent)} category="money" />
          {Object.keys(rollupPerson.byCategory).length ? (
            <Panel title="Cash spent by category" category="money">
              {Object.entries(rollupPerson.byCategory).map(([category, amount]) => (
                <RecordRow
                  key={category}
                  title={words(category)}
                  category="money"
                  amount={rupees(amount)}
                />
              ))}
            </Panel>
          ) : (
            <EmptyState category="money" title="No cash expenses by category" />
          )}
        </Panel>
      ) : null}
      {tab === "rollup" && !rollupPerson ? (
        <Panel title="Work cash balances" category="khata">
          {rollup.isPending ? <Loading label="Loading balances" skeleton /> : null}
          {rollup.error ? (
            <>
              <Copy error>{rollup.error.message}</Copy>
              <Button
                title="Retry"
                variant="secondary"
                onPress={() => {
                  void rollup.refetch();
                }}
              />
            </>
          ) : null}
          {rollup.data?.length === 0 ? (
            <EmptyState category="khata" title="No cash activity yet" />
          ) : null}
          {rollup.data?.map((person) => (
            <RecordRow
              key={person.id}
              title={person.name}
              subtitle={`${roleLabels[person.role]} · Received ${rupees(person.received)} · Spent ${rupees(person.spent)}`}
              category="people"
              amount={rupees(person.balance)}
              onPress={() => setRollupPerson(person)}
            />
          ))}
        </Panel>
      ) : null}
      {tab === "taken" ? (
        <Panel title="Salary and personal money" category="people">
          <Copy>Money received from the office.</Copy>
          {visibleEntries.length === 0 ? (
            <EmptyState category="people" title="You have taken no money from the office yet" />
          ) : null}
        </Panel>
      ) : null}
      {tab === "verify" ? (
        <Choices
          title="Verification status"
          items={[
            option("PENDING", "Awaiting check"),
            option("FLAGGED", "Flagged"),
            option("ALL", "All"),
          ]}
          value={approvalFilter}
          onChange={setApprovalFilter}
        />
      ) : null}
      {tab === "expense" ? (
        <Copy>Recent entries from the last seven days appear below.</Copy>
      ) : null}
      {tab === "ledger" && !vendor ? (
        <>
          {role === "supervisor" ? (
            <Metric label="Reported spend" value={rupees(data.balance.spent)} category="khata" />
          ) : (
            <Metric
              label="Work cash balance"
              value={rupees(data.balance.balance)}
              category="khata"
              detail={`Received ${rupees(data.balance.received)} · Given ${rupees(data.balance.given)} · Spent ${rupees(data.balance.spent)}`}
            />
          )}
          {canAddExpense ? (
            <Button title="Add expense" icon="plus" onPress={() => start("direct_expense")} />
          ) : null}
          {role !== "supervisor" ? (
            <Button
              title="Record work cash"
              variant="secondary"
              onPress={() =>
                start("transfer", { kind: "WORK", decision: desk ? "GIVE" : "RETURN" })
              }
            />
          ) : null}
        </>
      ) : null}
      {tab === "vendors" && !vendor ? (
        <>
          {["owner", "site_manager", "accountant"].includes(role) ? (
            <Button title="Add vendor" onPress={() => start("vendor")} />
          ) : null}
          <Button
            title="Record a payment"
            variant="secondary"
            onPress={() => start("vendor_payment")}
          />
          <Panel title="Vendor accounts">
            {data.vendors.length === 0 ? (
              <EmptyState category="vendors" title="No vendors yet" />
            ) : null}
            {data.vendors.map((item) => (
              <RecordRow
                key={item.id}
                title={item.name}
                subtitle={item.phone ?? item.sells}
                category="vendors"
                onPress={() => {
                  setVendorPage("detail");
                  setVendorId(item.id);
                }}
              />
            ))}
          </Panel>
        </>
      ) : null}
      {vendor && vendorPage === "detail" ? (
        <>
          {vendorLedger.isPending ? <Loading label="Loading vendor account" skeleton /> : null}
          {vendorLedger.error ? (
            <>
              <Copy error>{vendorLedger.error.message}</Copy>
              <Button
                title="Retry"
                variant="secondary"
                onPress={() => {
                  void vendorLedger.refetch();
                }}
              />
            </>
          ) : null}
          {vendorLedger.data ? (
            <Panel title="Vendor account" category="vendors">
              <Metric
                label="Purchased"
                value={rupees(vendorLedger.data.purchased)}
                category="vendors"
              />
              <Metric
                label="Received"
                value={rupees(vendorLedger.data.received)}
                category="vendors"
              />
              <Metric label="Paid" value={rupees(vendorLedger.data.paid)} category="vendors" />
              <Metric
                label="Balance owed"
                value={rupees(vendorLedger.data.balance)}
                category="vendors"
              />
              <Copy>Month-wise</Copy>
              {vendorLedger.data.months.length === 0 ? (
                <EmptyState category="vendors" title="No vendor activity yet" />
              ) : (
                vendorLedger.data.months
                  .slice(0, vendorMonthsExpanded ? undefined : 6)
                  .map((month) => (
                    <RecordRow
                      key={month.month}
                      title={month.month}
                      subtitle={`Purchased ${rupees(month.purchased)} · Received ${rupees(month.received)} · Paid ${rupees(month.paid)}`}
                      category="vendors"
                    />
                  ))
              )}
              {vendorLedger.data.months.length > 6 ? (
                <Button
                  title={vendorMonthsExpanded ? "Show less" : "Show more"}
                  variant="secondary"
                  onPress={() => setVendorMonthsExpanded(!vendorMonthsExpanded)}
                />
              ) : null}
            </Panel>
          ) : null}
          {vendor.phone ? <Copy>{vendor.phone}</Copy> : null}
          {vendor.sells ? <Copy>{vendor.sells}</Copy> : null}
          <SectionLink
            title="Record a payment"
            subtitle="Pay this vendor or record money received"
            category="vendors"
            icon="wallet"
            onPress={() => {
              setVendorPage("pay");
              start("vendor_payment", { vendor: vendor.id, kind: "VENDOR_PAYMENT" });
            }}
          />
          <SectionLink
            title="Full history"
            subtitle="Filter monthly vendor activity"
            category="khata"
            icon="clock"
            onPress={() => setVendorPage("history")}
          />
          {role === "owner" ||
          ((role === "site_manager" || role === "accountant") &&
            vendor.siteId === workspace.site_id) ? (
            <Button
              title="Edit vendor"
              variant="secondary"
              onPress={() =>
                start("vendor_edit", {
                  vendor: vendor.id,
                  name: vendor.name,
                  phone: vendor.phone ?? "",
                  sells: vendor.sells ?? "",
                })
              }
            />
          ) : null}
        </>
      ) : null}
      {vendor && vendorPage === "history" ? (
        <>
          <Choices
            title="Period"
            items={[
              option("3", "Last 3 months"),
              option("6", "Last 6 months"),
              option("12", "Last 12 months"),
              option("all", "All time"),
            ]}
            value={vendorHistoryPeriod}
            onChange={setVendorHistoryPeriod}
          />
          <Choices
            title="Transaction type"
            items={[
              option("all", "All activity"),
              option("purchased", "Purchased"),
              option("paid", "Paid"),
              option("received", "Received"),
            ]}
            value={vendorHistoryKind}
            onChange={setVendorHistoryKind}
          />
          {vendorLedger.isPending ? <Loading label="Loading vendor history" skeleton /> : null}
          {vendorLedger.error ? <Copy error>{vendorLedger.error.message}</Copy> : null}
          {vendorLedger.data
            ? (() => {
                const all = vendorLedger.data.months;
                const windowed =
                  vendorHistoryPeriod === "all" ? all : all.slice(0, Number(vendorHistoryPeriod));
                const selected =
                  vendorHistoryKind === "all"
                    ? windowed
                    : windowed.filter(
                        (row) =>
                          Number(row[vendorHistoryKind as "purchased" | "paid" | "received"]) > 0,
                      );
                const totals = selected.reduce(
                  (sum, row) => ({
                    purchased: sum.purchased + Number(row.purchased),
                    paid: sum.paid + Number(row.paid),
                    received: sum.received + Number(row.received),
                  }),
                  { purchased: 0, paid: 0, received: 0 },
                );
                const show = (key: "purchased" | "paid" | "received") =>
                  vendorHistoryKind === "all" || vendorHistoryKind === key;
                return (
                  <Panel title="Full history" category="vendors">
                    {selected.length === 0 ? (
                      <EmptyState category="vendors" title="No vendor activity in this period" />
                    ) : (
                      <>
                        <Copy>Period total · {selected.length} months</Copy>
                        {show("purchased") ? (
                          <Copy>Purchased {rupees(String(totals.purchased))}</Copy>
                        ) : null}
                        {show("paid") ? <Copy>Paid {rupees(String(totals.paid))}</Copy> : null}
                        {show("received") ? (
                          <Copy>Received {rupees(String(totals.received))}</Copy>
                        ) : null}
                        {selected.map((row) => (
                          <RecordRow
                            key={row.month}
                            title={row.month}
                            category="vendors"
                            subtitle={[
                              show("purchased") ? `Purchased ${rupees(row.purchased)}` : null,
                              show("received") ? `Received ${rupees(row.received)}` : null,
                              show("paid") ? `Paid ${rupees(row.paid)}` : null,
                            ]
                              .filter(Boolean)
                              .join(" · ")}
                          />
                        ))}
                      </>
                    )}
                  </Panel>
                );
              })()
            : null}
        </>
      ) : null}
      {tab === "salary" ? (
        <>
          <Button title="Salary bill" variant="secondary" onPress={() => setShowBill(true)} />
          <Metric label="Total salary paid" value={rupees(data.salaryPaid)} category="people" />
          <Button
            title="Give salary"
            onPress={() => start("transfer", { kind: "SALARY", decision: "GIVE" })}
          />
          {role !== "accountant" ? (
            <Button
              title="Set daily salary rate"
              variant="secondary"
              onPress={() => start("salary_rate")}
            />
          ) : null}
          {data.salaryRates.length > 0 ? (
            <Panel title="Daily rates">
              {data.salaryRates.map((rate) => (
                <RecordRow
                  key={rate.id}
                  title={rate.name}
                  subtitle={rate.date}
                  amount={rupees(rate.paise)}
                  category="people"
                />
              ))}
            </Panel>
          ) : null}
        </>
      ) : null}
      {showEntries ? (
        <Panel title="Entries">
          {visibleEntries.length === 0 && !query.error ? (
            <EmptyState category="khata" title="No matching entries" />
          ) : null}
        </Panel>
      ) : null}
    </Screen>
  );
}
