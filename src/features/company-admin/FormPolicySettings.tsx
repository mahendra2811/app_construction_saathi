import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { queryRpc } from "@/src/infra/supabase";
import { Button, Copy, Field, Loading, Screen } from "@/src/ui/primitives";
import { useAction } from "@/src/ui/useAction";
import { Amount, Choices, option, type Choice } from "@/src/ui/workflowFields";
import { roleLabels, type Workspace } from "../foundation/choices";
import { dateRoles, type ExpensePolicy } from "../money/expensePolicy";
import { toPaise } from "../money/paise";

type Draft = Omit<ExpensePolicy, "requestBackdateDays" | "roleBackdateDays"> & {
  requestBackdateDays: string;
  roleBackdateDays: Record<typeof dateRoles[number], string>;
};

function draftFrom(policy: ExpensePolicy): Draft {
  const inRupees = (amount: string) => `${amount.slice(0,-2)||"0"}.${amount.padStart(2,"0").slice(-2)}`;
  return { ...policy, requestCapPaise: inRupees(policy.requestCapPaise), supervisorDirectLimitPaise: inRupees(policy.supervisorDirectLimitPaise),
    requestBackdateDays: String(policy.requestBackdateDays), roleBackdateDays: {
      site_manager: String(policy.roleBackdateDays.site_manager ?? ""), supervisor: String(policy.roleBackdateDays.supervisor ?? ""),
      driver: String(policy.roleBackdateDays.driver ?? ""), worker: String(policy.roleBackdateDays.worker ?? ""),
    },
  };
}

function parseLimit(value: string) {
  if (/^0+(\.0{1,2})?$/.test(value.trim())) return "0";
  try { return toPaise(value); } catch { return undefined; }
}

const validDays = (value: string) => /^\d{1,3}$/.test(value.trim()) && Number(value) <= 366;

export function FormPolicySettings({ account, workspace, sites, onBack }: {
  account: string; workspace: Workspace; sites: Choice[]; onBack: () => void;
}) {
  const cache = useQueryClient();
  const job = useAction();
  const [site, setSite] = useState(workspace.site_id ?? "");
  const [draft, setDraft] = useState<Draft>();
  const [checked, setChecked] = useState(false);
  const [subcategory, setSubcategory] = useState("");
  const [parent, setParent] = useState("FOOD");
  const result = useQuery({ queryKey: ["form-policy-settings", account, workspace.grant_id, site],
    queryFn: ({signal}) => queryRpc<{ effective: ExpensePolicy; overrides: Partial<ExpensePolicy> }>("form_policy_settings", { p_grant: workspace.grant_id, p_site: site || null }, signal),
  });
  const values = draft ?? (result.data ? draftFrom(result.data.effective) : undefined);
  const company = workspace.role === "owner" && !site;

  function save(payload: Record<string, unknown>) {
    job.run(async () => {
      await queryRpc("save_form_policy", { p_grant: workspace.grant_id, p_site: site || null, p_data: payload });
      await Promise.all(["form-policy-settings", "expense-policy", "money", "fleet", "field-bootstrap"].map(area => cache.invalidateQueries({queryKey:[area,account]})));
      setDraft(undefined);
      setChecked(false);
      return "Form settings saved.";
    });
  }

  function change(next: Partial<Draft>) {
    if (values) { job.resetFeedback(); setDraft({ ...values, ...next }); }
  }

  const requestLimit = values && parseLimit(values.requestCapPaise);
  const supervisorLimit = values && parseLimit(values.supervisorDirectLimitPaise);
  const requestDaysInvalid = Boolean(company && values && !validDays(values.requestBackdateDays));
  const roleDaysInvalid = Boolean(company && values && dateRoles.some(role => values.roleBackdateDays[role].trim() && !validDays(values.roleBackdateDays[role])));
  const categoriesInvalid = Boolean(values && (!values.categories.some(category => category.enabled) || values.categories.some(category => !category.name.trim())));

  return <Screen title="Expense form settings">
    {workspace.role === "owner" ? <Choices title="Scope" items={[option("", "Company defaults"), ...sites]} value={site} onChange={(next) => {
      if (job.busy) return;
      setSite(next); setDraft(undefined); setChecked(false); setSubcategory(""); job.resetFeedback();
    }} /> : null}
    {result.isPending ? <Loading /> : null}
    {result.error ? <><Copy error>{result.error.message}</Copy><Button title="Retry" onPress={() => {void result.refetch();}} /></> : null}
    {site && result.data ? <Copy>{Object.keys(result.data.overrides).length ? "This site has its own expense settings." : "This site uses the company defaults."}</Copy> : null}
    {values ? <>
      <Amount title="Worker and Driver request limit (₹)" value={values.requestCapPaise} onChange={value=>change({requestCapPaise:value})} error={checked&&!requestLimit?"Enter an amount of zero or more with up to two decimals.":undefined}/>
      <Amount title="Supervisor direct expense limit (₹)" value={values.supervisorDirectLimitPaise} onChange={value=>change({supervisorDirectLimitPaise:value})} error={checked&&!supervisorLimit?"Enter an amount of zero or more with up to two decimals.":undefined}/>
      {company ? <>
        <Field label="Worker and Driver request backdating days" keyboardType="number-pad" value={values.requestBackdateDays} onChangeText={value=>change({requestBackdateDays:value})}
          error={checked&&requestDaysInvalid?"Enter a whole number from 0 to 366.":undefined}/>
        {dateRoles.map(role=><Field key={role} label={roleLabels[role]+" entry backdating days"} keyboardType="number-pad" value={values.roleBackdateDays[role]}
          onChangeText={value=>change({roleBackdateDays:{...values.roleBackdateDays,[role]:value}})}
          error={checked&&values.roleBackdateDays[role].trim()&&!validDays(values.roleBackdateDays[role])?"Enter a whole number from 0 to 366 or leave blank.":undefined}/>)}
        <Copy>Use 0 for today only. A blank role window allows older entries. Worker and Driver expense requests use their separate request window.</Copy>
      </> : null}
      <Button title={values.vendorCredit?"Vendor credit enabled":"Vendor credit disabled"} variant="secondary" onPress={()=>change({vendorCredit:!values.vendorCredit})}/>
      <Button title={values.showNote?"Notes shown":"Notes hidden"} variant="secondary" onPress={()=>change({showNote:!values.showNote})}/>
      <Button title={values.showProof?"Proof photos shown":"Proof photos hidden"} variant="secondary" onPress={()=>change({showProof:!values.showProof})}/>
      {values.categories.map(category=><Field key={category.id} label={category.id+" label"} maxLength={60} value={category.name}
        error={checked&&!category.name.trim()?"Enter a category label.":undefined}
        onChangeText={value=>change({categories:values.categories.map(item=>item.id===category.id?{...item,name:value}:item)})}/>)}
      {values.categories.map(category=><Button key={category.id} title={category.name+(category.enabled?" enabled":" disabled")} variant={category.enabled?"primary":"secondary"}
        onPress={()=>change({categories:values.categories.map(item=>item.id===category.id?{...item,enabled:!item.enabled}:item)})}/>)}
      {checked&&categoriesInvalid?<Copy error>Give each category a label and enable at least one.</Copy>:null}
      <Choices title="Subcategory parent" items={values.categories} value={parent} onChange={setParent}/>
      <Field label="New subcategory" maxLength={80} value={subcategory} onChangeText={setSubcategory}/>
      <Button title="Add subcategory" variant="secondary" disabled={!subcategory.trim()||values.subcategories.length>=60||values.subcategories.some(item=>item.category===parent&&item.name.toLowerCase()===subcategory.trim().toLowerCase())}
        onPress={()=>{change({subcategories:[...values.subcategories,{category:parent,name:subcategory.trim()}]});setSubcategory("");}}/>
      {values.subcategories.map((item,index)=><Button key={item.category+":"+index} title={"Remove "+item.name} variant="secondary" onPress={()=>change({subcategories:values.subcategories.filter((_,i)=>i!==index)})}/>)}
      <Button title="Save form settings" disabled={job.busy} onPress={()=>{
        setChecked(true);
        if (!requestLimit||!supervisorLimit||requestDaysInvalid||roleDaysInvalid||categoriesInvalid) return;
        const { requestBackdateDays,roleBackdateDays,...rest }=values;
        save({ ...rest, requestCapPaise:requestLimit, supervisorDirectLimitPaise:supervisorLimit,
          ...(company ? {requestBackdateDays:Number(requestBackdateDays),roleBackdateDays:Object.fromEntries(dateRoles.map(role=>[
            role,roleBackdateDays[role].trim() ? Number(roleBackdateDays[role]) : null,
          ]))} : {}),
        });
      }}/>
      {site&&result.data&&Object.keys(result.data.overrides).length?<Button title="Use company defaults" variant="secondary" disabled={job.busy} onPress={()=>save({})}/>:null}
    </> : null}
    {job.error?<Copy error>{job.error}</Copy>:null}{job.message?<Copy>{job.message}</Copy>:null}
    <Button title="Back" variant="secondary" disabled={job.busy} onPress={onBack}/>
  </Screen>;
}
