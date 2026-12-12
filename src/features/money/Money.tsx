import { useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import * as Crypto from "expo-crypto";
import { useState } from "react";
import { queryRpc } from "@/src/infra/supabase";
import { Button, Copy, Field, Loading, Screen } from "@/src/ui/primitives";
import { useAction } from "@/src/ui/useAction";
import { ProofPhoto, ViewProof, discardProof, uploadProof, type ProofKind } from "@/src/ui/ProofPhoto";
import { Amount, BusinessDate, Choices, DatePeriod, businessDateError, dateError, dateToday, daysAgo, option, periodError, type Choice } from "@/src/ui/workflowFields";
import { roleLabels, type Role, type Workspace } from "../foundation/choices";
import { moneyAmountError, rupees, toPaise } from "./paise";
import { expenseCategories, type ExpensePolicy } from "./expensePolicy";

type ExpenseDetails = { method?:string; vendor_id?:string; bill_no?:string; subcategory?:string };
type Entry = ExpenseDetails & { id:string; kind:string; amount_paise:string; business_date:string; note:string|null; state:string; category?:string; review_note?:string };
type Request = ExpenseDetails & { id:string; site_id:string; business_date:string; amount_paise:string; category:string; note:string|null; status:string; own:boolean; can_decide:boolean; decision_note?:string };
type Vendor = Choice & { phone?:string; sells?:string; siteId?:string };
type Staff = Choice & { role:Role; siteId?:string; khataEnabled:boolean };
type MoneyPage = {
  sites: Choice[]; vendors: Vendor[]; vendorBalance:string|null; staff: Staff[]; people: (Choice & {siteId:string})[];
  requests: Request[]; entries: Entry[]; balance: { received:string; given:string; spent:string; balance:string };
  salaryRates: { id:string; name:string; date:string; paise:string }[]; salaryPaid:string|null; khataEnabled:boolean;
  expensePolicy:ExpensePolicy; businessDate:string;
};
type Action = "expense_request"|"direct_expense"|"decide_expense"|"transfer"|"vendor"|"vendor_edit"|"vendor_payment"|"review"|"void"|"salary_rate"|"khata_access";
type Form = { action:Action; id:string; values:Record<string,string> };
type Props = { account:string; workspace:Workspace; onBack:()=>void };

const labels:Record<Action,string> = {
  expense_request:"Request an expense",direct_expense:"Add expense",decide_expense:"Confirm expense decision",
  transfer:"Record money transfer",vendor:"Add vendor",vendor_edit:"Edit vendor",vendor_payment:"Record vendor payment",
  review:"Verify money entry",void:"Void money entry",salary_rate:"Set salary rate",khata_access:"Khata access",
};
const moneyRank:Record<Role,number> = {owner:5,accountant:4,site_manager:3,supervisor:2,driver:1,worker:1};
const words = (text:string) => text.toLowerCase().replaceAll("_"," ");
type Period = {from:string;to:string};

export function Money({ account,workspace,onBack }:Props) {
  const grant=workspace.grant_id;
  const role=workspace.role;
  const desk=["owner","site_manager","accountant"].includes(role);
  const reviewer=role==="owner"||role==="accountant";
  const cache=useQueryClient();
  const job=useAction();
  const [site,setSite]=useState<string>();
  const [vendorId,setVendorId]=useState<string>();
  const [form,setForm]=useState<Form>();
  const [checked,setChecked]=useState(false);
  const [checkedBill,setCheckedBill]=useState(false);
  const [proof,setProof]=useState<string>();
  const [tab,setTab]=useState("ledger");
  const [entry,setEntry]=useState<Entry>();
  const [expense,setExpense]=useState<Request>();
  const [showBill,setShowBill]=useState(false);
  const [period,setPeriod]=useState<Period>();
  const [periodDraft,setPeriodDraft]=useState<Period>();
  const [checkedPeriod,setCheckedPeriod]=useState(false);
  const [from,setFrom]=useState(()=>`${dateToday().slice(0,7)}-01`);
  const [to,setTo]=useState(dateToday);
  const [bill,setBill]=useState<{total:string;rows:{id:string;name:string;rate:string|null;paid:string}[]}>();

  const scopedSite=site??workspace.site_id;
  const key=["money",account,grant,scopedSite,vendorId,period?.from,period?.to];
  const query=useInfiniteQuery({
    queryKey:key,initialPageParam:null as {date:string;id:string}|null,
    queryFn:({signal,pageParam})=>queryRpc<MoneyPage>("money_snapshot_period",{p_grant:grant,p_site:scopedSite,p_vendor:vendorId??null,
      p_before:pageParam?.date??null,p_before_id:pageParam?.id??null,p_from:period?.from??null,p_to:period?.to??null},signal),
    getNextPageParam:(page)=>{
      const last=page.entries.at(-1);
      return page.entries.length===40&&last?{date:last.business_date,id:last.id}:undefined;
    },
  });
  const data=query.data?.pages[0];
  const expenseSite=form?.action==="decide_expense"?expense?.site_id:form?.values.site;
  const sitePolicy=useQuery({queryKey:["expense-policy",account,grant,expenseSite],
    enabled:Boolean(expenseSite&&expenseSite!==scopedSite&&form&&["expense_request","direct_expense","decide_expense"].includes(form.action)),
    queryFn:({signal})=>queryRpc<ExpensePolicy>("expense_policy_for_site",{p_grant:grant,p_site:expenseSite},signal),
  });
  const feedback=<>{job.error?<Copy error>{job.error}</Copy>:null}{job.message?<Copy>{job.message}</Copy>:null}{job.busy?<Loading/>:null}</>;
  function start(action:Action,values:Record<string,string>={}) {
    job.resetFeedback();
    setChecked(false);
    discardProof(proof);
    setProof(undefined);
    setForm({action,id:Crypto.randomUUID(),values:{date:data?.businessDate??dateToday(),site:workspace.site_id??site??(data?.sites.length===1?data.sites[0]?.id??"":""),method:"CASH",...values}});
  }

  if (!data) return <Screen title="Khata">
    {query.error?<Copy error>{query.error.message}</Copy>:<Loading/>}
    <Button title="Refresh" onPress={()=>{void query.refetch();}}/>
    <Button title="Back" variant="secondary" onPress={onBack}/>
  </Screen>;

  if (showBill) return <Screen title="Salary bill" eyebrow={workspace.company_name}>
    <DatePeriod from={from} to={to} showErrors={checkedBill} limit={367} onChange={(nextFrom,nextTo)=>{
      job.resetFeedback(); setFrom(nextFrom); setTo(nextTo); setBill(undefined);
    }}/>
    {feedback}
    <Button title="Show bill" disabled={job.busy} onPress={()=>{
      setCheckedBill(true);
      if (dateError(from)||dateError(to)||periodError(from,to,367)) return;
      job.run(async()=>{setBill(await queryRpc("salary_bill",{p_grant:grant,p_site:site??workspace.site_id,p_from:from,p_to:to}));});
    }}/>
    {bill?<><Copy>Total paid {rupees(bill.total)}</Copy>
      {bill.rows.map((row)=><Copy key={row.id}>{row.name} · {rupees(row.paid)} paid{row.rate?` · ${rupees(row.rate)} daily rate`:""}</Copy>)}
    </>:null}
    <Button title="Back" variant="secondary" disabled={job.busy} onPress={()=>{setShowBill(false);setBill(undefined);setCheckedBill(false);job.resetFeedback();}}/>
  </Screen>;

  if (periodDraft) return <Screen title="Filter money history">
    <DatePeriod from={periodDraft.from} to={periodDraft.to} limit={367} showErrors={checkedPeriod} today={data.businessDate}
      onChange={(from,to)=>setPeriodDraft({from,to})}/>
    <Button title="Apply period" onPress={()=>{
      setCheckedPeriod(true);
      if(dateError(periodDraft.from)||dateError(periodDraft.to)||periodError(periodDraft.from,periodDraft.to,367)) return;
      setPeriod(periodDraft);setPeriodDraft(undefined);
    }}/>
    <Button title="Back" variant="secondary" onPress={()=>setPeriodDraft(undefined)}/>
  </Screen>;

  if (form) {
    const {action,id,values}=form;
    const expenseForm=action==="expense_request"||action==="direct_expense";
    const policy=sitePolicy.data??data.expensePolicy;
    const categories=policy?.categories.filter(category=>category.enabled)??expenseCategories;
    const subcategories=policy?.subcategories.filter(item=>item.category===values.category)??[];
    const payment=policy?.vendorCredit===false&&expenseForm?"CASH":values.method;
    const amountIssue=moneyAmountError(values.amount);
    const exactAmount=amountIssue?undefined:toPaise(values.amount!);
    const overSupervisorLimit=Boolean(action==="direct_expense"&&role==="supervisor"&&policy&&exactAmount&&BigInt(exactAmount)>BigInt(policy.supervisorDirectLimitPaise));
    const effectiveAction=overSupervisorLimit?"expense_request":action;
    const isCappedRequest=effectiveAction==="expense_request"&&(role==="worker"||role==="driver");
    const window=isCappedRequest?policy?.requestBackdateDays:role!=="owner"&&role!=="accountant"?policy?.roleBackdateDays[role]:undefined;
    const loadingPolicy=Boolean(expenseSite&&expenseSite!==scopedSite&&(expenseForm||action==="decide_expense")&&!sitePolicy.data);
    const set=(key:string,value:string)=>{
      job.resetFeedback();
      const next={...values,[key]:value};
      if (key==="site") { delete next.recipient; delete next.person; if (expenseForm) { delete next.vendor; delete next.category; delete next.subcategory; next.method="CASH"; } }
      if (action==="transfer"&&(key==="kind"||key==="decision")) delete next.recipient;
      if (expenseForm&&key==="method"&&value!=="VENDOR_CREDIT") delete next.vendor;
      if (key==="category") delete next.subcategory;
      setForm({action,id,values:next});
    };
    const needsMoney=["expense_request","direct_expense","transfer","vendor_payment","salary_rate"].includes(action);
    const chooseSite=["direct_expense","transfer","vendor","vendor_payment","salary_rate"].includes(action)&&!workspace.site_id;
    const methodInput=["transfer","vendor_payment"].includes(action)||(expenseForm&&policy?.vendorCredit!==false);
    const proofKind:ProofKind|undefined=expenseForm&&policy?.showProof!==false?(effectiveAction==="expense_request"?"request":"expense"):
      action==="transfer"&&role!=="accountant"?"transfer":undefined;
    const rank=moneyRank[role];
    const recipients=data.staff.filter((item)=>{
      if (values.site&&item.siteId&&item.siteId!==values.site) return false;
      if (values.kind==="WORK"&&(item.role==="supervisor"||role==="supervisor")) return false;
      if (values.decision==="RETURN") return rank!==moneyRank[item.role];
      return rank>moneyRank[item.role];
    });
    const eligibleVendors=data.vendors.filter((item)=>!item.siteId||!values.site||item.siteId===values.site);
    const errors:Record<string,string|undefined>={
      amount:needsMoney?(amountIssue??(isCappedRequest&&policy&&exactAmount&&BigInt(exactAmount)>BigInt(policy.requestCapPaise)?`Your limit is ${rupees(policy.requestCapPaise)} per request.`:undefined)):undefined,
      date:needsMoney?(action==="salary_rate"?dateError(values.date):businessDateError(values.date,role,{today:data.businessDate,window:expenseForm?window:undefined})):undefined,
      name:["vendor","vendor_edit"].includes(action)&&(!values.name?.trim()||values.name.trim().length>120)?"Enter a vendor name of up to 120 characters.":undefined,
      site:["direct_expense","vendor_payment","salary_rate"].includes(action)&&!values.site?"Choose a site.":undefined,
      category:expenseForm&&!categories.some(category=>category.id===values.category)?"Choose an enabled expense category.":undefined,
      vendor:(action==="vendor_payment"||payment==="VENDOR_CREDIT")&&!eligibleVendors.some((vendor)=>vendor.id===values.vendor)?"Choose an available vendor.":undefined,
      billNo:(values.billNo?.trim().length??0)>120?"Keep the bill number to 120 characters.":undefined,
      recipient:action==="transfer"&&!recipients.some((person)=>person.id===values.recipient)?"Choose an eligible person.":undefined,
      person:action==="salary_rate"&&!data.people.some((person)=>person.id===values.person&&person.siteId===values.site)?"Choose a person assigned to this site.":undefined,
      kind:["transfer","vendor_payment"].includes(action)&&!values.kind?"Choose a transaction type.":undefined,
      decision:action==="review"&&!values.decision?"Choose a review outcome.":undefined,
      note:(action==="void"||["FLAGGED","REJECTED"].includes(values.decision??""))&&!values.note?.trim()?"Enter a reason.":(values.note?.trim().length??0)>2000?"Keep notes to 2,000 characters.":undefined,
    };
    const field=(key:string,label:string)=><Field label={label} keyboardType={key==="phone"?"phone-pad":"default"} value={values[key]??""} onChangeText={(value)=>set(key,value)} error={checked?errors[key]:undefined}/>;
    const pick=(key:string,title:string,items:Choice[])=><Choices title={title} items={items} value={values[key]} onChange={(value)=>set(key,value)} error={checked?errors[key]:undefined}/>;
    return <Screen title={labels[action]} eyebrow={workspace.site_name??workspace.company_name}>
      {chooseSite?pick("site","Site",action==="vendor"?[option("","Company-wide"),...data.sites]:data.sites):null}
      {["vendor","vendor_edit"].includes(action)?<>{field("name","Vendor name")}{field("phone","Phone (optional)")}{field("sells","Supplies (optional)")}</>:null}
      {action==="khata_access"?<Copy>{values.enabled==="true"?"Enable":"Disable"} new Khata requests and eligible money receipts for this staff member.</Copy>:null}
      {action==="decide_expense"&&expense?<Copy>{rupees(expense.amount_paise)} · {words(expense.category)} · {words(values.decision??"")}</Copy>:null}
      {action==="review"?pick("decision","Review outcome",[option("VERIFIED","Verify"),option("FLAGGED","Flag")]):null}
      {action==="void"?<Copy>The entry will be excluded from balances. Its audit record stays available.</Copy>:null}
      {expenseForm?pick("category","Category",categories):null}
      {expenseForm&&subcategories.length?pick("subcategory","Subcategory (optional)",[option("","None"),...subcategories.map(item=>option(item.name))]):null}
      {action==="decide_expense"&&values.decision==="APPROVED"?pick("category","Final category",[option("","Use requested category"),...categories]):null}
      {action==="salary_rate"?pick("person","Person",data.people.filter((item)=>item.siteId===values.site)):null}
      {action==="transfer"?<>
        {pick("kind","Money type",desk?[option("WORK","Work cash"),option("SALARY","Salary"),option("PERSONAL","Personal")]:[option("WORK","Work cash")])}
        {values.kind==="WORK"?pick("decision","Direction",[option("GIVE","Give cash"),option("RETURN","Record returned cash")]):null}
        {pick("recipient","Other person",recipients.map((item)=>option(item.id,`${item.name} · ${roleLabels[item.role]}`)))}
      </>:null}
      {action==="vendor_payment"?pick("kind","Direction",[option("VENDOR_PAYMENT","Pay vendor"),option("VENDOR_RECEIPT","Receive from vendor")]):null}
      {methodInput?pick("method","Payment method",expenseForm?[option("CASH","Cash"),option("VENDOR_CREDIT","Vendor credit")]:[option("CASH","Cash"),option("UPI_BANK","UPI or bank")]):null}
      {action==="vendor_payment"||payment==="VENDOR_CREDIT"?pick("vendor","Vendor",eligibleVendors):null}
      {expenseForm?field("billNo","Bill number (optional)"):null}
      {needsMoney?<><Amount title={action==="salary_rate"?"Daily rate (₹)":"Amount (₹)"} value={values.amount??""} onChange={(value)=>set("amount",value)} error={checked?errors.amount:undefined}/>
        <BusinessDate label={action==="salary_rate"?"Effective date":"Business date"} value={values.date??""} today={data.businessDate} window={expenseForm?window:undefined} onChange={(value)=>set("date",value)} error={checked?errors.date:undefined}/></>:null}
      {!["vendor","vendor_edit","salary_rate","khata_access"].includes(action)&&(!expenseForm||policy?.showNote!==false)?field("note",["FLAGGED","REJECTED"].includes(values.decision??"")||action==="void"?"Reason":"Notes (optional)"):null}
      {overSupervisorLimit?<Copy>This expense exceeds your direct limit and will be submitted for approval.</Copy>:null}
      {loadingPolicy&&!sitePolicy.error?<Loading/>:null}
      {sitePolicy.error?<><Copy error>{sitePolicy.error.message}</Copy><Button title="Retry site settings" onPress={()=>{void sitePolicy.refetch();}}/></>:null}
      {proofKind?<ProofPhoto uri={proof} onChange={setProof}/>:null}
      {feedback}
      <Button title={action==="void"?"Confirm void":overSupervisorLimit?"Submit for approval":"Save"} variant={action==="void"?"danger":"primary"} disabled={job.busy||loadingPolicy}
        onPress={()=>{setChecked(true);if(Object.values(errors).some(Boolean)) return;job.run(async()=>{
          const {amount,...rest}=values;
          const payload:Record<string,unknown>=Object.fromEntries(Object.entries(rest).filter(([,value])=>value!==""));
          if (amount) payload.amountPaise=toPaise(amount);
          if (action==="transfer"&&values.kind!=="WORK") payload.decision="GIVE";
          if (expenseForm) {
            payload.method=payment||"CASH";
            if(payment!=="VENDOR_CREDIT") delete payload.vendor;
            if(policy?.showNote===false) delete payload.note;
            if(!subcategories.some(item=>item.name===values.subcategory)) delete payload.subcategory;
          }
          const record=await queryRpc<string>("money_save",{p_grant:grant,p_action:effectiveAction,p_id:id,p_data:payload});
        if (proof&&proofKind) await uploadProof(grant,proofKind,record,proof);
        setProof(undefined);
          setForm(undefined);setEntry(undefined);setExpense(undefined);
          await Promise.all([cache.invalidateQueries({queryKey:["money",account]}),cache.invalidateQueries({queryKey:["fuel-vendors",account]}),cache.invalidateQueries({queryKey:["home",account]})]);
          return overSupervisorLimit?"Expense request submitted.":"Saved.";
        });}}/>
      <Button title="Back" variant="secondary" disabled={job.busy} onPress={()=>{discardProof(proof);setProof(undefined);setForm(undefined);job.resetFeedback();}}/>
    </Screen>;
  }

  if (expense) return <Screen title="Expense request" eyebrow={workspace.company_name}>
    <Copy>{rupees(expense.amount_paise)} · {words(expense.category)} · {words(expense.status)}</Copy>
    <ViewProof grant={grant} kind="request" record={expense.id}/>
    <Copy>{expense.business_date} · {expense.method==="VENDOR_CREDIT"?"Vendor credit":"Cash"}{expense.subcategory?" · "+expense.subcategory:""}</Copy>
    {expense.bill_no?<Copy>Bill number {expense.bill_no}</Copy>:null}
    {expense.vendor_id?<Copy>{data.vendors.find(v=>v.id===expense.vendor_id)?.name??"Vendor credit"}</Copy>:null}
    {expense.note?<Copy>{expense.note}</Copy>:null}{expense.decision_note?<Copy>{expense.decision_note}</Copy>:null}
    {expense.status==="PENDING"&&reviewer&&expense.can_decide?<>
      <Button title="Approve and verify" onPress={()=>start("decide_expense",{request:expense.id,decision:"APPROVED"})}/>
      <Button title="Reject" variant="danger" onPress={()=>start("decide_expense",{request:expense.id,decision:"REJECTED"})}/>
    </>:null}
    {expense.status==="PENDING"&&expense.own?<Button title="Withdraw" variant="secondary" onPress={()=>start("decide_expense",{request:expense.id,decision:"CANCELLED"})}/>:null}
    <Button title="Back" variant="secondary" onPress={()=>setExpense(undefined)}/>
  </Screen>;

  if (entry) return <Screen title="Ledger entry" eyebrow={workspace.company_name}>
    <Copy>{rupees(entry.amount_paise)} · {words(entry.kind)} · {words(entry.state)}</Copy>
    <Copy>{entry.business_date}{entry.category?` · ${words(entry.category)}`:""}</Copy>
    {entry.kind==="EXPENSE"?<ViewProof grant={grant} kind="expense" record={entry.id}/>:null}
    {["WORK","SALARY","PERSONAL"].includes(entry.kind)?<ViewProof grant={grant} kind="transfer" record={entry.id}/>:null}
    {entry.method==="VENDOR_CREDIT"?<Copy>Vendor credit {data.vendors.find(v=>v.id===entry.vendor_id)?.name??""}</Copy>:null}
    {entry.subcategory?<Copy>{entry.subcategory}</Copy>:null}{entry.bill_no?<Copy>Bill number {entry.bill_no}</Copy>:null}
    {entry.note?<Copy>{entry.note}</Copy>:null}{entry.review_note?<Copy>{entry.review_note}</Copy>:null}
    {!["VERIFIED","VOID"].includes(entry.state)&&reviewer?<Button title="Review" onPress={()=>start("review",{entry:entry.id,decision:"VERIFIED"})}/>:null}
    {!["VERIFIED","VOID"].includes(entry.state)&&["owner","site_manager"].includes(role)?<Button title="Void entry" variant="danger" onPress={()=>start("void",{entry:entry.id})}/>:null}
    <Button title="Back" variant="secondary" onPress={()=>setEntry(undefined)}/>
  </Screen>;

  const vendor=data.vendors.find((item)=>item.id===vendorId);
  const entries=query.data?.pages.flatMap((page)=>page.entries)??[];
  const visibleEntries=entries.filter((row)=>tab==="salary"?row.kind==="SALARY":tab==="verify"?row.state==="PENDING"||row.state==="FLAGGED":true);
  const tabs=[option("ledger","Ledger"),option("requests","Expense requests"),...(desk?[option("vendors","Vendors"),option("salary","Salary")]:[]),...(reviewer?[option("verify","Verification")]:[])];
  return <Screen title={vendor?.name??"Khata"} eyebrow={workspace.site_name??workspace.company_name}>
    {feedback}{query.error?<Copy error>{query.error.message}</Copy>:null}
    {!vendor?<Choices title="View" items={tabs} value={tab} onChange={(value)=>setTab(value)}/>:null}
    {!workspace.site_id&&data.sites.length>1?<Choices title="Site filter" items={[option("all","All sites"),...data.sites]} value={site??"all"}
      onChange={(value)=>setSite(value==="all"?undefined:value)}/>:null}
    {tab!=="vendors"||vendor?<Choices title="History period" items={[option("all","All dates"),option("2","Last 2 days"),option("7","Last 7 days"),option("custom","Custom dates")]}
      value={!period?"all":period.to===data.businessDate&&period.from===daysAgo(1,data.businessDate)?"2":
        period.to===data.businessDate&&period.from===daysAgo(6,data.businessDate)?"7":"custom"}
      onChange={(choice)=>{
        if(choice==="all") setPeriod(undefined);
        else if(choice==="custom"){setCheckedPeriod(false);setPeriodDraft(period??{from:daysAgo(6,data.businessDate),to:data.businessDate});}
        else setPeriod({from:daysAgo(Number(choice)-1,data.businessDate),to:data.businessDate});
      }}/>:null}
    {tab==="ledger"&&!vendor?<>
      {role==="supervisor"?<Copy>Reported spend {rupees(data.balance.spent)}</Copy>:<><Copy>Work cash balance {rupees(data.balance.balance)}</Copy>
        <Copy>Received {rupees(data.balance.received)} · Given {rupees(data.balance.given)} · Cash spent {rupees(data.balance.spent)}</Copy></>}
      {(["owner","site_manager"].includes(role)||(role==="supervisor"&&data.khataEnabled))?<Button title="Add expense" onPress={()=>start("direct_expense")}/>:null}
      {role!=="supervisor"?<Button title="Record work cash" variant="secondary" onPress={()=>start("transfer",{kind:"WORK",decision:desk?"GIVE":"RETURN"})}/>:null}
    </>:null}
    {tab==="requests"?<>
      {!desk&&data.khataEnabled?<Button title="Request an expense" onPress={()=>start("expense_request")}/>:null}
      {!desk&&!data.khataEnabled?<Copy>Expense requests are disabled for this role.</Copy>:null}
      {data.requests.length===0?<Copy>No expense requests yet.</Copy>:null}
      {data.requests.map((item)=><Button key={item.id} title={`${rupees(item.amount_paise)} · ${words(item.category)} · ${words(item.status)}`}
        variant="secondary" onPress={()=>setExpense(item)}/>)}
      {["owner","site_manager"].includes(role)?data.staff.filter((item)=>["worker","driver","supervisor"].includes(item.role)).map((item)=><Button
        key={item.id} title={`${item.khataEnabled?"Disable":"Enable"} Khata for ${item.name}`} variant="secondary"
        onPress={()=>start("khata_access",{staff:item.id,enabled:String(!item.khataEnabled)})}/>):null}
    </>:null}
    {tab==="vendors"&&!vendor?<>
      {["owner","site_manager"].includes(role)?<Button title="Add vendor" onPress={()=>start("vendor")}/>:null}
      {data.vendors.length===0?<Copy>No vendors yet.</Copy>:null}
      {data.vendors.map((item)=><Button key={item.id} title={item.name} variant="secondary" onPress={()=>setVendorId(item.id)}/>)}
    </>:null}
    {vendor?<>
      <Copy>Balance owed {rupees(data.vendorBalance)}</Copy>
      {vendor.phone?<Copy>{vendor.phone}</Copy>:null}{vendor.sells?<Copy>{vendor.sells}</Copy>:null}
      <Button title="Record vendor payment" onPress={()=>start("vendor_payment",{vendor:vendor.id,kind:"VENDOR_PAYMENT"})}/>
      {role==="owner"||(role==="site_manager"&&vendor.siteId===workspace.site_id)?<Button title="Edit vendor" variant="secondary"
        onPress={()=>start("vendor_edit",{vendor:vendor.id,name:vendor.name,phone:vendor.phone??"",sells:vendor.sells??""})}/>:null}
    </>:null}
    {tab==="salary"?<>
      <Button title="Salary bill" variant="secondary" onPress={()=>setShowBill(true)}/>
      <Copy>Total salary paid {rupees(data.salaryPaid)}</Copy>
      <Button title="Give salary" onPress={()=>start("transfer",{kind:"SALARY",decision:"GIVE"})}/>
      {role!=="accountant"?<Button title="Set daily salary rate" variant="secondary" onPress={()=>start("salary_rate")}/>:null}
      {data.salaryRates.map((rate)=><Copy key={rate.id}>{rate.name} · {rupees(rate.paise)} per day · {rate.date}</Copy>)}
    </>:null}
    {["ledger","salary","verify"].includes(tab)||vendor?<>
      {visibleEntries.length===0?<Copy>No matching entries.</Copy>:null}
      {visibleEntries.map((item)=><Button key={item.id} title={`${item.business_date} · ${rupees(item.amount_paise)} · ${words(item.kind)}`}
        variant="secondary" onPress={()=>setEntry(item)}/>)}
      {query.hasNextPage?<Button title="Load more" variant="secondary" disabled={query.isFetchingNextPage} onPress={()=>{void query.fetchNextPage();}}/>:null}
    </>:null}
    <Button title="Refresh" variant="secondary" onPress={()=>{void query.refetch();}}/>
    <Button title="Back" variant="secondary" onPress={vendor?()=>setVendorId(undefined):onBack}/>
  </Screen>;
}
