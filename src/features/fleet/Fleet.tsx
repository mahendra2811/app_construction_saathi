import { useQuery, useQueryClient } from "@tanstack/react-query";
import * as Crypto from "expo-crypto";
import { useState } from "react";
import { queryRpc } from "@/src/infra/supabase";
import { Button, Copy, Field, Loading, Screen } from "@/src/ui/primitives";
import { useAction } from "@/src/ui/useAction";
import { Amount, Choices, dateToday, option, type Choice } from "@/src/ui/workflowFields";
import type { Workspace } from "../foundation/choices";
import { rupees, toPaise } from "../money/paise";

type Vehicle = { id:string; site_id:string; name?:string; registration:string; tracking:"KM"|"HOURS"|"BOTH"; driver_grant?:string; status:string };
type Issue = { id:string; vehicle_id:string; litres:number; ack:string; review:string|null; cost_paise:string|null; business_date:string; ack_note?:string };
type Fill = { id:string; vehicle_id:string; litres:number; source:string; business_date:string; amount_paise:string|null; review:string|null };
type Trip = {id:string;vehicle_id:string;business_date:string;from_text:string;to_text:string;purpose:string|null};
type VehicleDay = { id:string; vehicle_id:string; business_date:string; start_reading:number; end_reading:number|null; start_hours?:number; end_hours?:number };
type FleetData = {
  sites:Choice[]; types:(Choice & { tracking:string })[]; vehicles:Vehicle[]; drivers:(Choice & { site_id:string })[]; days:VehicleDay[];
  issues:Issue[]; fills:Fill[]; stock:number|null;
  purchases: { id:string; business_date:string; litres:number; remaining:number; total_paise:string|null }[];
  switches: { id:string; vehicle_id:string; driver_grant:string; status:string }[];
};
type Action = "type"|"vehicle"|"assign"|"switch_request"|"switch_decision"|"morning"|"evening"|"purchase"|"issue"|"acknowledge"|"fill"|"review_issue"|"review_fill";
type Form = { action:Action; id:string; values:Record<string,string> };
const titles:Record<Action,string> = {
  type:"Add vehicle type", vehicle:"Add vehicle", assign:"Assign driver", switch_request:"Request vehicle switch",
  switch_decision:"Vehicle switch decision", morning:"Morning meter", evening:"Evening meter", purchase:"Buy diesel stock",
  issue:"Issue diesel", acknowledge:"Acknowledge diesel", fill:"Record fuel fill", review_issue:"Review diesel issue", review_fill:"Review fuel fill",
};
type Props = { account:string; workspace:Workspace; page:"fleet"|"fuel"; onBack:()=>void };

export function Fleet({ account,workspace,page,onBack }:Props) {
  const grant=workspace.grant_id;
  const role=workspace.role;
  const cache=useQueryClient();
  const job=useAction();
  const [site,setSite]=useState<string>();
  const [form,setForm]=useState<Form>();
  const [tripsOpen,setTripsOpen]=useState(false);
  const key=["fleet",account,grant,site];
  const query=useQuery({
    queryKey:key,queryFn:({signal})=>queryRpc<FleetData>("fleet_snapshot",{p_grant:grant,p_site:site??workspace.site_id},signal),
  });
  const trips=useQuery({
    queryKey:["fleet-trips",account,grant,site],enabled:tripsOpen,
    queryFn:({signal})=>queryRpc<Trip[]>("fleet_trips",{p_grant:grant,p_site:site??workspace.site_id},signal),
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
    setForm({action,id:Crypto.randomUUID(),values:{date:dateToday(),site:workspace.site_id??site??(data?.sites.length===1?data.sites[0]?.id??"":""),...values}});
  }

  if (!data) return <Screen title={page==="fleet"?"Fleet":"Diesel and fuel"}>
    {query.error?<Copy error>{query.error.message}</Copy>:<Loading/>}
    <Button title="Refresh" onPress={()=>{void query.refetch();}}/>
    <Button title="Back" variant="secondary" onPress={onBack}/>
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
      {meter||stockPurchase||review?field("note",values.decision==="FLAGGED"?"Explain the discrepancy":"Notes (optional)"):null}
      {feedback}
      <Button title="Save" disabled={job.busy} onPress={()=>job.run(async()=>{
        const {price,total,...rest}=values;
        const payload=Object.fromEntries(Object.entries(rest).filter(([,value])=>value!==""));
        if (price) payload.pricePaise=toPaise(price);
        if (total) payload.amountPaise=toPaise(total);
        await queryRpc("fleet_save",{p_grant:grant,p_action:action,p_id:id,p_data:payload});
        setForm(undefined);
        await Promise.all([cache.invalidateQueries({queryKey:["fleet",account,grant]}),cache.invalidateQueries({queryKey:["money",account,grant]})]);
        return "Saved.";
      })}/>
      <Button title="Back" variant="secondary" onPress={()=>setForm(undefined)}/>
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
      {data.vehicles.map((item)=><Copy key={item.id}>{item.registration} · {item.tracking} · {item.status.toLowerCase()}{item.driver_grant===grant?" · Assigned to you":""}</Copy>)}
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
      {data.issues.map((item)=><Copy key={item.id}>{item.business_date} · {nameOf(item.vehicle_id)} · {item.litres} L · {item.ack.toLowerCase()}{item.cost_paise?` · ${rupees(item.cost_paise)}`:""}{item.review?` · ${item.review.toLowerCase()}`:""}</Copy>)}
      {role==="driver"?data.issues.filter((item)=>item.ack==="PENDING").map((item)=><Button key={item.id} title={`Acknowledge ${item.litres} L · ${nameOf(item.vehicle_id)}`} variant="secondary"
        onPress={()=>start("acknowledge",{issue:item.id,vehicle:item.vehicle_id,decision:"CONFIRMED"})}/>):null}
      {reviewer?data.issues.filter((item)=>item.ack!=="PENDING"&&item.review!=="VERIFIED").map((item)=><Button key={item.id} title={`Review issue · ${nameOf(item.vehicle_id)}`} variant="secondary"
        onPress={()=>start("review_issue",{record:item.id,decision:"VERIFIED"})}/>):null}
      {data.fills.map((item)=><Copy key={item.id}>{item.business_date} · {nameOf(item.vehicle_id)} · {item.litres} L · {item.source.toLowerCase().replaceAll("_"," ")}</Copy>)}
      {reviewer?data.fills.filter((item)=>item.review!=="VERIFIED").map((item)=><Button key={item.id} title={`Review fill · ${nameOf(item.vehicle_id)}`} variant="secondary"
        onPress={()=>start("review_fill",{record:item.id,decision:"VERIFIED"})}/>):null}
      {data.purchases.map((item)=><Copy key={item.id}>{item.business_date} · Purchased {item.litres} L · {item.remaining} L left · {rupees(item.total_paise)}</Copy>)}
    </>}
    <Button title="Refresh" variant="secondary" onPress={()=>{void query.refetch();}}/>
    <Button title="Back" variant="secondary" onPress={onBack}/>
  </Screen>;
}
