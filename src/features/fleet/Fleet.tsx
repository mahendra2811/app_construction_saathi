import { useQuery, useQueryClient } from "@tanstack/react-query";
import * as Crypto from "expo-crypto";
import { useState } from "react";
import { queryRpc } from "@/src/infra/supabase";
import { Button, Copy, Field, Loading, Screen } from "@/src/ui/primitives";
import { useAction } from "@/src/ui/useAction";
import { ProofPhoto, ViewProof, discardProof, uploadProof, type ProofKind } from "@/src/ui/ProofPhoto";
import { Amount, BusinessDate, Choices, HistoryPeriod, businessDateError, dateError, dateToday, option, type Choice, type HistoryRange } from "@/src/ui/workflowFields";
import type { Workspace } from "../foundation/choices";
import { moneyAmountError, rupees, toPaise } from "../money/paise";
import { VehicleMetadata, VehicleTypeFields, vehicleValueError, type VehicleField } from "./VehicleFormFields";

type Vehicle = { id:string; site_id:string; typeId:string; name?:string; registration:string; tracking:"KM"|"HOURS"|"BOTH"; driver_grant?:string; status:string; customValues:Record<string,string>; documentDates:Record<string,string> };
type Issue = { id:string; vehicle_id:string; litres:number; ack:string; review:string|null; cost_paise:string|null; business_date:string; ack_note?:string; voided_at?:string };
type Fill = { id:string; vehicle_id:string; litres:number; source:string; business_date:string; amount_paise:string|null; review:string|null };
type Trip = {id:string;vehicle_id:string;business_date:string;from_text:string;to_text:string;purpose:string|null};
type VehicleDay = { id:string; vehicle_id:string; business_date:string; start_reading:number; end_reading:number|null; start_hours?:number; end_hours?:number };
type FleetData = {
  sites:Choice[]; types:(Choice & { tracking:string; fields?:VehicleField[] })[]; vehicles:Vehicle[]; drivers:(Choice & { site_id:string })[]; days:VehicleDay[];
  issues:Issue[]; fills:Fill[]; stock:number|null;
  purchases: { id:string; business_date:string; litres:number; remaining:number; total_paise:string|null; voided_at?:string }[];
  switches: { id:string; vehicle_id:string; driver_grant:string; status:string }[];
  businessDate:string; backdateDays:number|null;
};
type Action = "type"|"vehicle"|"assign"|"switch_request"|"switch_decision"|"morning"|"evening"|"purchase"|"issue"|"acknowledge"|"fill"|"review_issue"|"review_fill"|"void_issue"|"void_purchase";
type Form = { action:Action; id:string; values:Record<string,string> };
const titles:Record<Action,string> = {
  type:"Add vehicle type", vehicle:"Add vehicle", assign:"Assign driver", switch_request:"Request vehicle switch",
  switch_decision:"Vehicle switch decision", morning:"Morning meter", evening:"Evening meter", purchase:"Buy diesel stock",
  issue:"Issue diesel", acknowledge:"Acknowledge diesel", fill:"Record fuel fill", review_issue:"Review diesel issue", review_fill:"Review fuel fill",void_issue:"Void diesel issue",void_purchase:"Void diesel purchase",
};
type Props = { account:string; workspace:Workspace; page:"fleet"|"fuel"; onBack:()=>void };
const decimal = (value?: string) => Boolean(value && /^\d{1,13}(\.\d{1,3})?$/.test(value.trim()));

function expectedFuelPaise(litres?: string, price?: string) {
  if (!decimal(litres)||!litres||!price||moneyAmountError(price)) return;
  const [whole,fraction=""]=litres.trim().split(".");
  const millilitres=BigInt(whole!)*1000n+BigInt(fraction.padEnd(3,"0"));
  if (millilitres>0n) return (millilitres*BigInt(toPaise(price))+500n)/1000n;
}

export function Fleet({ account,workspace,page,onBack }:Props) {
  const grant=workspace.grant_id;
  const role=workspace.role;
  const cache=useQueryClient();
  const job=useAction();
  const [site,setSite]=useState<string>();
  const [range,setRange]=useState<HistoryRange>();
  const [tripRange,setTripRange]=useState<HistoryRange>();
  const [form,setForm]=useState<Form>();
  const [checked,setChecked]=useState(false);
  const [proof,setProof]=useState<string>();
  const [tripsOpen,setTripsOpen]=useState(false);
  const [vehicleOpen,setVehicleOpen]=useState<Vehicle>();
  const [vehicleName,setVehicleName]=useState("");
  const [vehicleStatus,setVehicleStatus]=useState("ACTIVE");
  const [registration,setRegistration]=useState("");
  const [typeFields,setTypeFields]=useState<VehicleField[]>([]);
  const [vehicleValues,setVehicleValues]=useState<Record<string,string>>({});
  const [documentDates,setDocumentDates]=useState<Record<string,string>>({});
  const key=["fleet",account,grant,site,range?.from,range?.to];
  const query=useQuery({
    queryKey:key,queryFn:({signal})=>queryRpc<FleetData>("fleet_snapshot_period",{p_grant:grant,p_site:site??workspace.site_id,p_from:range?.from??null,p_to:range?.to??null},signal),
  });
  const trips=useQuery({
    queryKey:["fleet-trips",account,grant,site,tripRange?.from,tripRange?.to],enabled:tripsOpen,
    queryFn:({signal})=>queryRpc<Trip[]>("fleet_trips_period",{p_grant:grant,p_site:site??workspace.site_id,p_from:tripRange?.from??null,p_to:tripRange?.to??null},signal),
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
  const vehicleFields=(id?:string)=>data?.types.find(type=>type.id===id)?.fields??[];
  const invalidMetadata=(fields:VehicleField[])=>fields.some(field=>vehicleValueError(field,vehicleValues[field.key]))||
    Object.values(documentDates).some(value=>value.trim()&&dateError(value.trim()));
  const clean = (values:Record<string,string>) => Object.fromEntries(Object.entries(values).flatMap(([key,value])=>value.trim()?[[key,value.trim()]]:[]));
  const metadata = (fields:VehicleField[]) => <VehicleMetadata fields={fields} values={vehicleValues} documents={documentDates} checked={checked}
    onValue={(key,value)=>{job.resetFeedback();setVehicleValues(previous=>({...previous,[key]:value}));}}
    onDate={(key,value)=>{job.resetFeedback();setDocumentDates(previous=>({...previous,[key]:value}));}}/>;
  const feedback=<>{job.error?<Copy error>{job.error}</Copy>:null}{job.message?<Copy>{job.message}</Copy>:null}{job.busy?<Loading/>:null}</>;
  function start(action:Action,values:Record<string,string>={}) {
    job.resetFeedback();
    setChecked(false);
    setTypeFields([]);setVehicleValues({});setDocumentDates({});
    discardProof(proof);
    setProof(undefined);
    setForm({action,id:Crypto.randomUUID(),values:{date:data?.businessDate??dateToday(),site:workspace.site_id??site??(data?.sites.length===1?data.sites[0]?.id??"":""),...values}});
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
      <Field label="Registration" value={registration} error={checked&&(!registration.trim()||registration.trim().length>40)?"Enter a registration of up to 40 characters.":undefined}
        onChangeText={value=>{job.resetFeedback();setRegistration(value);}}/>
      <Field label="Vehicle name (optional)" value={vehicleName} error={checked&&vehicleName.trim().length>100?"Keep the vehicle name to 100 characters.":undefined} onChangeText={(value)=>{job.resetFeedback();setVehicleName(value);}}/>
      <Choices title="Status" items={[option("ACTIVE","Active"),option("MAINTENANCE","Maintenance"),option("INACTIVE","Inactive")]}
        value={vehicleStatus} onChange={(value)=>{job.resetFeedback();setVehicleStatus(value);}}/>
      {metadata(vehicleFields(vehicleOpen.typeId))}
      <Button title="Save vehicle details" disabled={job.busy} onPress={()=>{setChecked(true);if(vehicleName.trim().length>100||!registration.trim()||registration.trim().length>40||invalidMetadata(vehicleFields(vehicleOpen.typeId)))return;job.run(async()=>{
        await queryRpc("update_vehicle_form",{p_grant:grant,p_vehicle:vehicleOpen.id,p_data:{registration,name:vehicleName.trim(),status:vehicleStatus,
          customValues:clean(vehicleValues),documentDates:clean(documentDates)}});
        setVehicleOpen(undefined);
        await cache.invalidateQueries({queryKey:["fleet",account]});
        return "Saved.";
      });}}/>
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
    <HistoryPeriod range={tripRange} onChange={setTripRange} today={data.businessDate}/>
    {trips.isPending?<Loading/>:null}{trips.error?<Copy error>{trips.error.message}</Copy>:null}
    {trips.data?.length===0?<Copy>No historical trips for this workspace.</Copy>:null}
    {trips.data?.map((item)=><Copy key={item.id}>{item.business_date} · {nameOf(item.vehicle_id)} · {item.from_text} to {item.to_text}{item.purpose?` · ${item.purpose}`:""}</Copy>)}
    <Button title="Refresh" variant="secondary" onPress={()=>{void trips.refetch();}}/>
    <Button title="Back" variant="secondary" onPress={()=>setTripsOpen(false)}/>
  </Screen>;

  if (form) {
    const {action,id,values}=form;
    const set=(key:string,value:string)=>{
      job.resetFeedback();
      const next={...values,[key]:value};
      if (key==="vehicle") { delete next.driver; delete next.reading; delete next.hours; }
      if (key==="type") setVehicleValues({});
      if (key==="site"||key==="status"&&value!=="ACTIVE") delete next.driver;
      if (key==="source") { delete next.vendor; if (value==="SITE_STOCK") delete next.total; }
      if (action==="purchase"&&(key==="litres"||key==="price")) {
        const expected=expectedFuelPaise(next.litres,next.price);
        next.total=expected===undefined?"":`${expected/100n}.${String(expected%100n).padStart(2,"0")}`;
      }
      setForm({action,id,values:next});
    };
    const stockPurchase=action==="purchase";
    const meter=["morning","evening","issue","acknowledge","fill"].includes(action);
    const vehicle=data.vehicles.find((item)=>item.id===values.vehicle);
    const vehiclePicker=["assign","switch_request","morning","evening","issue","fill"].includes(action);
    const candidates=(role==="driver" && action!=="switch_request" ? ownVehicles : data.vehicles).filter((item)=>item.status==="ACTIVE");
    const review=action==="review_issue" || action==="review_fill";
    const voiding=action==="void_issue" || action==="void_purchase";
    const proofKind:ProofKind|undefined=action==="purchase"||action==="issue"||action==="fill"?action:undefined;
    const fieldsForVehicle=vehicleFields(values.type);
    const normalizedTypeFields=typeFields.map(field=>({...field,label:field.label.trim(),options:field.type==="select"?[...new Set(field.options?.map(value=>value.trim()).filter(Boolean))]:undefined}));
    const badTypeFields=normalizedTypeFields.some(field=>!field.label||(field.type==="select"&&(!field.options?.length||field.options.length>20||field.options.some(value=>value.length>60))));
    const requireReading=meter&&Boolean(vehicle)&&(action!=="issue"||Boolean(values.reading||values.hours));
    const requireHours=requireReading&&vehicle?.tracking==="BOTH";
    const hasDate=["morning","evening","purchase","issue","fill"].includes(action);
    const window=action==="fill"&&role==="driver"?0:data.backdateDays;
    const hasLitres=["purchase","issue","fill"].includes(action);
    const requiresTotal=stockPurchase||(action==="fill"&&Boolean(values.source)&&values.source!=="SITE_STOCK");
    const availableStock=action==="issue"&&vehicle&&(site??workspace.site_id)===vehicle.site_id?data.stock:null;
    const expected=stockPurchase?expectedFuelPaise(values.litres,values.price):undefined;
    const entered=requiresTotal&&!moneyAmountError(values.total)?BigInt(toPaise(values.total!)):undefined;
    const difference=expected!==undefined&&entered!==undefined?(entered>expected?entered-expected:expected-entered):0n;
    const tolerance=expected===undefined?100n:(expected+100n)/200n;
    const errors:Record<string,string|undefined>={
      name:action==="type"&&(!values.name?.trim()||values.name.trim().length>100)?"Enter a type name of up to 100 characters.":undefined,
      vehicleName:action==="vehicle"&&(values.name?.trim().length??0)>100?"Keep the vehicle name to 100 characters.":undefined,
      fields:action==="type"&&badTypeFields?"Check each field label and use up to 20 choices per list.":undefined,
      registration:action==="vehicle"&&(!values.registration?.trim()||values.registration.trim().length>40)?"Enter a registration of up to 40 characters.":undefined,
      tracking:action==="type"&&!values.tracking?"Choose the vehicle’s meter type.":undefined,
      type:action==="vehicle"&&!values.type?"Choose a vehicle type.":undefined,
      site:(action==="vehicle"||stockPurchase)&&!values.site?"Choose a site.":undefined,
      vehicle:vehiclePicker&&!candidates.some((item)=>item.id===values.vehicle)?"Choose an available vehicle.":undefined,
      driver:action==="assign"&&!data.drivers.some((item)=>item.id===values.driver&&item.site_id===vehicle?.site_id)?"Choose an eligible driver for this site.":undefined,
      date:hasDate?businessDateError(values.date,role,{today:data.businessDate,window}):undefined,
      litres:hasLitres&&(!decimal(values.litres)||Number(values.litres)<=0)?"Enter litres greater than zero, with up to three decimals.":
        availableStock!==null&&Number(values.litres)>availableStock?`Only ${availableStock} litres were available at the last refresh.`:undefined,
      price:stockPurchase?moneyAmountError(values.price):undefined,
      total:requiresTotal?(moneyAmountError(values.total)??(difference>(tolerance>100n?tolerance:100n)?"The total must match litres multiplied by the price per litre.":undefined)):undefined,
      reading:requireReading&&!decimal(values.reading)?"Enter a non-negative meter reading with up to three decimals.":undefined,
      hours:requireHours&&!decimal(values.hours)?"Enter the hour meter reading with up to three decimals.":undefined,
      loads:action==="evening"&&values.loads?.trim()&&(!/^\d{1,10}$/.test(values.loads.trim())||Number(values.loads)>2_147_483_647)?"Enter a whole number of loads.":undefined,
      source:action==="fill"&&!values.source?"Choose a payment source.":undefined,
      vendor:action==="fill"&&values.source==="SHOP_CREDIT"&&!vendors.data?.vendors.some((item)=>item.id===values.vendor)?"Choose an available vendor.":undefined,
      decision:(review||action==="switch_decision"||action==="acknowledge")&&!values.decision?"Choose an outcome.":undefined,
      note:(voiding||values.decision==="FLAGGED")&&!values.note?.trim()?"Enter a reason.":
        (values.note?.trim().length??0)>2000?"Keep notes to 2,000 characters.":undefined,
    };
    const field=(key:string,label:string)=><Field label={label} value={values[key]??""} error={checked?errors[key]:undefined} onChangeText={(value)=>set(key,value)}/>;
    const amount=(key:string,label:string)=><Amount title={label} value={values[key]??""} error={checked?errors[key]:undefined} onChange={(value)=>set(key,value)}/>;
    const pick=(key:string,title:string,items:Choice[])=><Choices title={title} items={items} value={values[key]} error={checked?errors[key]:undefined} onChange={(value)=>set(key,value)}/>;
    return <Screen title={titles[action]} eyebrow={workspace.site_name??workspace.company_name}>
      {action==="type"?<>{field("name","Type name")}{pick("tracking","Meter type",[option("KM","Kilometres"),option("HOURS","Hours"),option("BOTH","Kilometres and hours")])}
        <VehicleTypeFields fields={typeFields} checked={checked} onChange={(value)=>{job.resetFeedback();setTypeFields(value);}} onAdd={()=>setTypeFields(previous=>[...previous,{key:"field_"+Crypto.randomUUID().replaceAll("-",""),label:"",type:"text",required:false}])}/>
        {checked&&errors.fields?<Copy error>{errors.fields}</Copy>:null}</>:null}
      {action==="vehicle"?<>{field("registration","Registration")}
        <Field label="Vehicle name (optional)" value={values.name??""} onChangeText={(value)=>set("name",value)} error={checked?errors.vehicleName:undefined}/>
        {pick("type","Vehicle type",data.types)}{pick("status","Status",[option("ACTIVE","Active"),option("MAINTENANCE","Maintenance"),option("INACTIVE","Inactive")])}
        {(!values.status||values.status==="ACTIVE")&&values.site?pick("driver","Assign driver (optional)",[option("","No assignment"),...data.drivers.filter(item=>item.site_id===values.site)]):null}
        {metadata(fieldsForVehicle)}</>:null}
      {(action==="vehicle"||stockPurchase)&&!workspace.site_id?pick("site","Site",data.sites):null}
      {vehiclePicker?pick("vehicle","Vehicle",candidates.map((item)=>option(item.id,`${item.registration}${item.name?` · ${item.name}`:""}`))):null}
      {action==="assign"?pick("driver","Driver",data.drivers.filter((item)=>item.site_id===vehicle?.site_id)):null}
      {action==="switch_decision"?pick("decision","Decision",role==="driver"?[option("CANCELLED","Cancel my request")]:[option("APPROVED","Approve switch"),option("REJECTED","Reject switch")]):null}
      {hasDate?<BusinessDate value={values.date??""} today={data.businessDate} window={window} onChange={(value)=>set("date",value)} error={checked?errors.date:undefined}/>:null}
      {["purchase","issue","fill"].includes(action)?amount("litres","Litres"):null}
      {availableStock!==null&&Number(values.litres)>availableStock?<Button title="Refresh diesel stock" variant="secondary" disabled={query.isFetching||job.busy} onPress={()=>{void query.refetch();}}/>:null}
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
      <Button title={voiding?"Confirm void":"Save"} variant={voiding?"danger":"primary"} disabled={job.busy} onPress={()=>{setChecked(true);if(Object.values(errors).some(Boolean)||(action==="vehicle"&&invalidMetadata(fieldsForVehicle))) return;job.run(async()=>{
        const {price,total,...rest}=values;
        const payload:Record<string,unknown>=clean(rest);
        if (action==="type") payload.fields=normalizedTypeFields;
        if (action==="vehicle") { payload.customValues=clean(vehicleValues); payload.documentDates=clean(documentDates); }
        if (price) payload.pricePaise=toPaise(price);
        if (total) payload.amountPaise=toPaise(total);
        if (voiding) await queryRpc("void_fuel",{p_grant:grant,p_kind:action==="void_issue"?"issue":"purchase",p_record:values.record,p_note:values.note});
        else {
          const record=await queryRpc<string>("fleet_save",{p_grant:grant,p_action:action,p_id:id,p_data:payload});
          if (proof&&proofKind) await uploadProof(grant,proofKind,record,proof);
        }
        setProof(undefined);
        setForm(undefined);
        await Promise.all(["fleet","fleet-trips","vehicle-detail","money","home"].map((area)=>cache.invalidateQueries({queryKey:[area,account]})));
        return "Saved.";
      });}}/>
      <Button title="Back" variant="secondary" disabled={job.busy} onPress={()=>{discardProof(proof);setProof(undefined);setForm(undefined);job.resetFeedback();}}/>
    </Screen>;
  }

  return <Screen title={page==="fleet"?"Fleet":"Diesel and fuel"} eyebrow={workspace.site_name??workspace.company_name}>
    <HistoryPeriod range={range} onChange={setRange} today={data.businessDate}/>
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
          setChecked(false);job.resetFeedback();setVehicleOpen(item);setVehicleName(item.name??"");setVehicleStatus(item.status);
          setRegistration(item.registration);setVehicleValues(item.customValues??{});setDocumentDates(item.documentDates??{});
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
