import { useQuery, useQueryClient } from "@tanstack/react-query";
import * as Crypto from "expo-crypto";
import { useState } from "react";
import { queryRpc } from "@/src/infra/supabase";
import { Button, Copy, Field, Loading, Screen } from "@/src/ui/primitives";
import { useAction } from "@/src/ui/useAction";
import { ProofPhoto, ViewProof, discardProof, uploadProof, type ProofKind } from "@/src/ui/ProofPhoto";
import { Amount, Choices, dateToday, option, type Choice } from "@/src/ui/workflowFields";
import type { Workspace } from "../foundation/choices";
import { rupees, toPaise } from "../money/paise";

type Vehicle = { id:string; site_id:string; name?:string; registration:string; tracking:"KM"|"HOURS"|"BOTH"; driver_grant?:string; status:string };
type Issue = { id:string; vehicle_id:string; litres:number; ack:string; review:string|null; cost_paise:string|null; business_date:string; ack_note?:string; voided_at?:string };
type Fill = { id:string; vehicle_id:string; litres:number; source:string; business_date:string; amount_paise:string|null; review:string|null };
type Trip = {id:string;vehicle_id:string;business_date:string;from_text:string;to_text:string;purpose:string|null};
type VehicleDay = { id:string; vehicle_id:string; business_date:string; start_reading:number; end_reading:number|null; start_hours?:number; end_hours?:number };
type FleetData = {
  sites:Choice[]; types:(Choice & { tracking:string })[]; vehicles:Vehicle[]; drivers:(Choice & { site_id:string })[]; days:VehicleDay[];
  issues:Issue[]; fills:Fill[]; stock:number|null;
  purchases: { id:string; business_date:string; litres:number; remaining:number; total_paise:string|null; voided_at?:string }[];
  switches: { id:string; vehicle_id:string; driver_grant:string; status:string }[];
};
type Action = "type"|"vehicle"|"assign"|"switch_request"|"switch_decision"|"morning"|"evening"|"purchase"|"issue"|"acknowledge"|"fill"|"review_issue"|"review_fill"|"void_issue"|"void_purchase";
type Form = { action:Action; id:string; values:Record<string,string> };
const titles:Record<Action,string> = {
  type:"Add vehicle type", vehicle:"Add vehicle", assign:"Assign driver", switch_request:"Request vehicle switch",
  switch_decision:"Vehicle switch decision", morning:"Morning meter", evening:"Evening meter", purchase:"Buy diesel stock",
  issue:"Issue diesel", acknowledge:"Acknowledge diesel", fill:"Record fuel fill", review_issue:"Review diesel issue", review_fill:"Review fuel fill",void_issue:"Void diesel issue",void_purchase:"Void diesel purchase",
};
type Props = { account:string; workspace:Workspace; page:"fleet"|"fuel"; onBack:()=>void };

export function Fleet({ account,workspace,page,onBack }:Props) {
  const grant=workspace.grant_id;
  const role=workspace.role;
  const cache=useQueryClient();
  const job=useAction();
  const [site,setSite]=useState<string>();
  const [form,setForm]=useState<Form>();
  const [proof,setProof]=useState<string>();
  const [tripsOpen,setTripsOpen]=useState(false);
  const [vehicleOpen,setVehicleOpen]=useState<Vehicle>();
  const [vehicleName,setVehicleName]=useState("");
  const [vehicleStatus,setVehicleStatus]=useState("ACTIVE");
  const key=["fleet",account,grant,site];
  const query=useQuery({
    queryKey:key,queryFn:({signal})=>queryRpc<FleetData>("fleet_snapshot",{p_grant:grant,p_site:site??workspace.site_id},signal),
  });
  const trips=useQuery({
    queryKey:["fleet-trips",account,grant,site],enabled:tripsOpen,
    queryFn:({signal})=>queryRpc<Trip[]>("fleet_trips",{p_grant:grant,p_site:site??workspace.site_id},signal),
  });
  const vehicleDetail=useQuery({
    queryKey:["vehicle-detail",account,grant,vehicleOpen?.id],enabled:Boolean(vehicleOpen),
    queryFn:({signal})=>queryRpc<{assignments:{id:string;driver:string;assignedAt:string;endedAt:string|null}[]}>("vehicle_detail",{p_grant:grant,p_vehicle:vehicleOpen?.id},signal),
  });
  const vendors=useQuery({
    queryKey:["fuel-vendors",account,grant,site],enabled:form?.action==="fill"&&form.values.source==="SHOP_CREDIT",
    queryFn:({signal})=>queryRpc<{vendors:Choice[]}>("money_snapshot",{p_grant:grant,p_site:site??workspace.site_id},signal),
  });
  const data=query.data;
  const operator=["owner","site_manager","supervisor"].includes(role);
  const reviewer=["owner","site_manager","accountant"].includes(role);
  const ownVehicles=data?.vehicles.filter((item)=>item.driver_grant===grant)??[];
  const nameOf=(id:string)=>data?.vehicles.find((item)=>item.id===id)?.registration??"Vehicle";
  const feedback=<>{job.error?<Copy error>{job.error}</Copy>:null}{job.message?<Copy>{job.message}</Copy>:null}{job.busy?<Loading/>:null}</>;
  function start(action:Action,values:Record<string,string>={}) {
    discardProof(proof);
    setProof(undefined);
    setForm({action,id:Crypto.randomUUID(),values:{date:dateToday(),site:workspace.site_id??site??(data?.sites.length===1?data.sites[0]?.id??"":""),...values}});
  }

  if (!data) return <Screen title={page==="fleet"?"Fleet":"Diesel and fuel"}>
    {query.error?<Copy error>{query.error.message}</Copy>:<Loading/>}
    <Button title="Refresh" onPress={()=>{void query.refetch();}}/>
    <Button title="Back" variant="secondary" onPress={onBack}/>
  </Screen>;

  if (vehicleOpen) return <Screen title={vehicleOpen.registration} eyebrow={workspace.site_name??workspace.company_name}>
    <Copy>Meter {vehicleOpen.tracking}</Copy>
    <Copy>{vehicleOpen.status.toLowerCase()}</Copy>
    {["owner","site_manager"].includes(role)?<>
      <Field label="Vehicle name" value={vehicleName} onChangeText={setVehicleName}/>
      <Choices title="Status" items={[option("ACTIVE","Active"),option("MAINTENANCE","Maintenance"),option("INACTIVE","Inactive")]}
        value={vehicleStatus} onChange={setVehicleStatus}/>
      <Button title="Save vehicle details" disabled={job.busy} onPress={()=>job.run(async()=>{
        await queryRpc("update_vehicle",{p_grant:grant,p_vehicle:vehicleOpen.id,p_name:vehicleName,p_status:vehicleStatus});
        setVehicleOpen(undefined);
        await cache.invalidateQueries({queryKey:["fleet",account,grant]});
        return "Saved.";
      })}/>
    </>:null}
    <Copy>Driver assignment history</Copy>
    {vehicleDetail.isPending?<Loading/>:null}
    {vehicleDetail.error?<Copy error>{vehicleDetail.error.message}</Copy>:null}
    {vehicleDetail.data?.assignments.length===0?<Copy>No previous assignments.</Copy>:null}
    {vehicleDetail.data?.assignments.map((item)=><Copy key={item.id}>
      {item.driver} · {item.assignedAt.slice(0,10)}{item.endedAt?` to ${item.endedAt.slice(0,10)}`:" · Active"}
    </Copy>)}
    {feedback}
    <Button title="Back" variant="secondary" onPress={()=>setVehicleOpen(undefined)}/>
  </Screen>;

  if (tripsOpen) return <Screen title="Trip history" eyebrow={workspace.site_name??workspace.company_name}>
    {trips.isPending?<Loading/>:null}{trips.error?<Copy error>{trips.error.message}</Copy>:null}
    {trips.data?.length===0?<Copy>No historical trips for this workspace.</Copy>:null}
    {trips.data?.map((item)=><Copy key={item.id}>{item.business_date} · {nameOf(item.vehicle_id)} · {item.from_text} to {item.to_text}{item.purpose?` · ${item.purpose}`:""}</Copy>)}
    <Button title="Refresh" variant="secondary" onPress={()=>{void trips.refetch();}}/>
    <Button title="Back" variant="secondary" onPress={()=>setTripsOpen(false)}/>
  </Screen>;

  if (form) {
    const {action,id,values}=form;
    const set=(key:string,value:string)=>setForm({action,id,values:{...values,[key]:value}});
    const field=(key:string,label:string)=><Field label={label} value={values[key]??""} onChangeText={(value)=>set(key,value)}/>;
    const amount=(key:string,label:string)=><Amount title={label} value={values[key]??""} onChange={(value)=>set(key,value)}/>;
    const pick=(key:string,title:string,items:Choice[])=><Choices title={title} items={items} value={values[key]} onChange={(value)=>set(key,value)}/>;
    const stockPurchase=action==="purchase";
    const meter=["morning","evening","issue","acknowledge","fill"].includes(action);
    const vehicle=data.vehicles.find((item)=>item.id===values.vehicle);
    const vehiclePicker=["assign","switch_request","morning","evening","issue","fill"].includes(action);
    const candidates=(role==="driver" && action!=="switch_request" ? ownVehicles : data.vehicles).filter((item)=>item.status==="ACTIVE");
    const review=action==="review_issue" || action==="review_fill";
    const voiding=action==="void_issue" || action==="void_purchase";
    const proofKind:ProofKind|undefined=action==="purchase"||action==="issue"||action==="fill"?action:undefined;
    const decimal=(value?:string)=>Boolean(value&&/^\d+(\.\d{1,3})?$/.test(value));
    const positive=(value?:string)=>decimal(value)&&Number(value)>0;
    const needed={
      type:[values.name,values.tracking],vehicle:[values.site,values.type,values.registration],
      assign:[values.vehicle,values.driver],switch_request:[values.vehicle],switch_decision:[values.request,values.decision],
      morning:[values.vehicle,values.date,decimal(values.reading)],evening:[values.vehicle,values.date,decimal(values.reading)],
      purchase:[values.site,values.date,positive(values.litres),values.price,values.total],
      issue:[values.vehicle,values.date,positive(values.litres)],
      acknowledge:[values.issue,values.decision,decimal(values.reading)],
      fill:[values.vehicle,values.date,positive(values.litres),decimal(values.reading),values.source,
        values.source!=="SHOP_CREDIT"||values.vendor,values.source==="SITE_STOCK"||values.total],
      review_issue:[values.record,values.decision],review_fill:[values.record,values.decision],
      void_issue:[values.record,values.note?.trim()],void_purchase:[values.record,values.note?.trim()],
    };
    const requireHours=vehicle?.tracking==="BOTH"&&meter&&(action!=="issue"||Boolean(values.reading));
    const invalid=needed[action].some((value)=>!value)||(requireHours&&!decimal(values.hours))||
      (values.decision==="FLAGGED"&&!values.note?.trim());
    return <Screen title={titles[action]} eyebrow={workspace.site_name??workspace.company_name}>
      {action==="type"?<>{field("name","Type name")}{pick("tracking","Meter type",[option("KM","Kilometres"),option("HOURS","Hours"),option("BOTH","Kilometres and hours")])}</>:null}
      {action==="vehicle"?<>{field("registration","Registration")}{field("name","Vehicle name (optional)")}{pick("type","Vehicle type",data.types)}</>:null}
      {(action==="vehicle"||stockPurchase)&&!workspace.site_id?pick("site","Site",data.sites):null}
      {vehiclePicker?pick("vehicle","Vehicle",candidates.map((item)=>option(item.id,`${item.registration}${item.name?` · ${item.name}`:""}`))):null}
      {action==="assign"?pick("driver","Driver",data.drivers.filter((item)=>item.site_id===vehicle?.site_id)):null}
      {action==="switch_decision"?pick("decision","Decision",role==="driver"?[option("CANCELLED","Cancel my request")]:[option("APPROVED","Approve switch"),option("REJECTED","Reject switch")]):null}
      {["morning","evening","purchase","issue","fill"].includes(action)?field("date","Business date (YYYY-MM-DD)"):null}
      {["purchase","issue","fill"].includes(action)?amount("litres","Litres"):null}
      {stockPurchase?<>{amount("price","Price per litre (₹)")}{amount("total","Total amount (₹)")}</>:null}
      {meter&&vehicle?<>{amount("reading",`${vehicle.tracking==="HOURS"?"Hour meter":"Odometer"}${action==="issue"?" (optional)":""}`)}
        {vehicle.tracking==="BOTH"?amount("hours",`Hour meter${action==="issue"?" (optional)":""}`):null}</>:null}
      {action==="evening"?amount("loads","Loads (optional)"):null}
      {action==="fill"?<>
        {pick("source","Payment source",[option("SITE_STOCK","Site stock"),option("SELF_PAY","Paid by driver"),option("SHOP_CREDIT","Shop credit")])}
        {values.source==="SELF_PAY"||values.source==="SHOP_CREDIT"?amount("total","Total amount (₹)"):null}
        {values.source==="SHOP_CREDIT"?pick("vendor","Vendor",vendors.data?.vendors??[]):null}
        {vendors.error?<Copy error>{vendors.error.message}</Copy>:null}
      </>:null}
      {action==="acknowledge"?pick("decision","Outcome",[option("CONFIRMED","Confirm diesel received"),option("FLAGGED","Flag discrepancy")]):null}
      {review?pick("decision","Review outcome",[option("VERIFIED","Verify"),option("FLAGGED","Flag")]):null}
      {meter||stockPurchase||review||voiding?field("note",voiding?"Reason for voiding":values.decision==="FLAGGED"?"Explain the discrepancy":"Notes (optional)"):null}
      {review&&values.record?<ViewProof grant={grant} kind={action==="review_issue"?"issue":"fill"} record={values.record}/>:null}
      {proofKind?<ProofPhoto uri={proof} onChange={setProof}/>:null}
      {feedback}
      <Button title={voiding?"Confirm void":"Save"} variant={voiding?"danger":"primary"} disabled={job.busy||invalid} onPress={()=>job.run(async()=>{
        const {price,total,...rest}=values;
        const payload=Object.fromEntries(Object.entries(rest).filter(([,value])=>value!==""));
        if (price) payload.pricePaise=toPaise(price);
        if (total) payload.amountPaise=toPaise(total);
        if (voiding) await queryRpc("void_fuel",{p_grant:grant,p_kind:action==="void_issue"?"issue":"purchase",p_record:values.record,p_note:values.note});
        else {
          const record=await queryRpc<string>("fleet_save",{p_grant:grant,p_action:action,p_id:id,p_data:payload});
          if (proof&&proofKind) await uploadProof(grant,proofKind,record,proof);
        }
        setProof(undefined);
        setForm(undefined);
        await Promise.all([cache.invalidateQueries({queryKey:["fleet",account,grant]}),cache.invalidateQueries({queryKey:["money",account,grant]})]);
        return "Saved.";
      })}/>
      <Button title="Back" variant="secondary" onPress={()=>{discardProof(proof);setProof(undefined);setForm(undefined);}}/>
    </Screen>;
  }

  return <Screen title={page==="fleet"?"Fleet":"Diesel and fuel"} eyebrow={workspace.site_name??workspace.company_name}>
    {feedback}
    {query.error?<Copy error>{query.error.message}</Copy>:null}
    {!workspace.site_id&&data.sites.length>1?<Choices title="Filter site" items={[option("all","All sites"),...data.sites]} value={site??"all"} onChange={(value)=>setSite(value==="all"?undefined:value)}/>:null}
    {page==="fleet"?<>
      {role==="owner"?<Button title={titles.type} variant="secondary" onPress={()=>start("type",{tracking:"KM"})}/>:null}
      {["owner","site_manager"].includes(role)?<Button title={titles.vehicle} onPress={()=>start("vehicle")}/>:null}
      {operator&&data.vehicles.length?<Button title={titles.assign} variant="secondary" onPress={()=>start("assign")}/>:null}
      {role==="driver"?<Button title={titles.switch_request} variant="secondary" onPress={()=>start("switch_request")}/>:null}
      {["driver","site_manager"].includes(role)?<>
        <Button title={titles.morning} onPress={()=>start("morning",ownVehicles.length===1?{vehicle:ownVehicles[0]!.id}:{})}/>
        <Button title={titles.evening} variant="secondary" onPress={()=>start("evening",ownVehicles.length===1?{vehicle:ownVehicles[0]!.id}:{})}/>
      </>:null}
      {data.vehicles.filter((item)=>role!=="driver"||item.driver_grant===grant).map((item)=><Button key={item.id}
        title={`${item.registration} · ${item.tracking} · ${item.status.toLowerCase()}`} variant="secondary" onPress={()=>{
          setVehicleOpen(item);setVehicleName(item.name??"");setVehicleStatus(item.status);
        }}/>)}
      {operator||role==="driver"?data.switches.filter((item)=>item.status==="PENDING").map((item)=><Button key={item.id} title={`Switch request · ${nameOf(item.vehicle_id)}`} variant="secondary"
        onPress={()=>start("switch_decision",{request:item.id,vehicle:item.vehicle_id,decision:role==="driver"?"CANCELLED":"APPROVED"})}/>):null}
      <Button title="Trip history" variant="secondary" onPress={()=>setTripsOpen(true)}/>
      {data.days.length?<Copy>Recent readings</Copy>:null}
      {data.days.map((day)=><Copy key={day.id}>{day.business_date} · {nameOf(day.vehicle_id)} · {day.start_reading}{day.end_reading==null?"":` → ${day.end_reading}`}</Copy>)}
    </>:<>
      {data.stock!=null?<Copy>{data.stock} L in stock</Copy>:null}
      {operator?<><Button title={titles.purchase} onPress={()=>start("purchase")}/>
        <Button title={titles.issue} variant="secondary" onPress={()=>start("issue")}/></>:null}
      {["owner","site_manager","driver"].includes(role)?<Button title={titles.fill} variant="secondary" onPress={()=>start("fill",{source:"SITE_STOCK",vehicle:ownVehicles.length===1?ownVehicles[0]!.id:""})}/>:null}
      {data.issues.map((item)=><Copy key={item.id}>{item.business_date} · {nameOf(item.vehicle_id)} · {item.litres} L · {item.voided_at?"voided":item.ack.toLowerCase()}{item.cost_paise?` · ${rupees(item.cost_paise)}`:""}{item.review?` · ${item.review.toLowerCase()}`:""}</Copy>)}
      {role==="driver"?data.issues.filter((item)=>item.ack==="PENDING"&&!item.voided_at).map((item)=><Button key={item.id} title={`Acknowledge ${item.litres} L · ${nameOf(item.vehicle_id)}`} variant="secondary"
        onPress={()=>start("acknowledge",{issue:item.id,vehicle:item.vehicle_id,decision:"CONFIRMED"})}/>):null}
      {reviewer?data.issues.filter((item)=>item.ack!=="PENDING"&&item.review!=="VERIFIED"&&!item.voided_at).map((item)=><Button key={item.id} title={`Review issue · ${nameOf(item.vehicle_id)}`} variant="secondary"
        onPress={()=>start("review_issue",{record:item.id,decision:"VERIFIED"})}/>):null}
      {data.fills.map((item)=><Copy key={item.id}>{item.business_date} · {nameOf(item.vehicle_id)} · {item.litres} L · {item.source.toLowerCase().replaceAll("_"," ")}</Copy>)}
      {reviewer?data.fills.filter((item)=>item.review!=="VERIFIED").map((item)=><Button key={item.id} title={`Review fill · ${nameOf(item.vehicle_id)}`} variant="secondary"
        onPress={()=>start("review_fill",{record:item.id,decision:"VERIFIED"})}/>):null}
      {operator?data.issues.filter((item)=>item.review!=="VERIFIED"&&!item.voided_at).map((item)=><Button key={item.id}
        title={`Void issue · ${item.litres} L · ${nameOf(item.vehicle_id)}`} variant="secondary" onPress={()=>start("void_issue",{record:item.id})}/>):null}
      {data.purchases.map((item)=><Copy key={item.id}>{item.business_date} · Purchased {item.litres} L · {item.remaining} L left · {rupees(item.total_paise)}{item.voided_at?" · Voided":""}</Copy>)}
      {operator?data.purchases.filter((item)=>!item.voided_at&&item.remaining===item.litres).map((item)=><Button key={item.id}
        title={`Void purchase · ${item.business_date} · ${item.litres} L`} variant="secondary" onPress={()=>start("void_purchase",{record:item.id})}/>):null}
    </>}
    <Button title="Refresh" variant="secondary" onPress={()=>{void query.refetch();}}/>
    <Button title="Back" variant="secondary" onPress={onBack}/>
  </Screen>;
}
