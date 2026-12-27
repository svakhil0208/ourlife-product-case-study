import { formatInr, getHouseholdContext } from '@/lib/household';
import { supabase } from '@/lib/supabase';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

type Scope = 'Household' | 'Akhil' | 'Krishna';
type Tx = { transaction_type: string; amount: number; owner_id: string; visibility: string; transaction_date: string; is_recurring: boolean };
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };

export default function HomeTab() {
  const [scope, setScope] = useState<Scope>('Household');
  const [names, setNames] = useState<Record<string,string>>({});
  const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const [totals, setTotals] = useState({income:0, expenses:0, portfolio:0, health:0, trips:0, groceries:0});
  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const ctx = await getHouseholdContext();
      const [members, tx, holdings, logs, trips, groceries] = await Promise.all([
        supabase.from('household_members').select('user_id').eq('household_id', ctx.householdId),
        supabase.from('money_transactions').select('transaction_type,amount,owner_id,visibility,transaction_date,is_recurring').eq('household_id', ctx.householdId),
        supabase.from('investment_holdings').select('current_value,owner_id,visibility').eq('household_id', ctx.householdId),
        supabase.from('health_logs').select('owner_id,visibility,metric_type,value_boolean,logged_at').eq('household_id', ctx.householdId).gte('logged_at', `${today()}T00:00:00`).lt('logged_at', `${today()}T23:59:59.999`),
        supabase.from('trips').select('id,start_date,status').eq('household_id', ctx.householdId).neq('status','completed'),
        supabase.from('grocery_items').select('id').eq('household_id', ctx.householdId).eq('is_purchased',false),
      ]);
      const failure = [members,tx,holdings,logs,trips,groceries].find(x=>x.error)?.error; if(failure) throw failure;
      const memberIds = (members.data??[]).map(m=>m.user_id);
      const profiles = memberIds.length ? await supabase.from('profiles').select('id,full_name').in('id',memberIds) : {data:[],error:null};
      if(profiles.error) throw profiles.error;
      const nameMap: Record<string,string> = Object.fromEntries((profiles.data??[]).map(p=>[p.id,p.full_name])); setNames(nameMap);
      const selectedId = Object.entries(nameMap).find(([,n])=>n.toLowerCase().includes(scope.toLowerCase()))?.[0];
      const inScope = (r:{owner_id:string;visibility:string}) => scope==='Household' ? (r.visibility==='shared' || r.owner_id===ctx.userId) : (r.visibility==='shared' || r.owner_id===selectedId);
      const rows=(tx.data??[]).filter(inScope) as Tx[];
      const month=today().slice(0,7); const monthly=rows.filter(r=>r.transaction_date.startsWith(month) || (r.transaction_type==='income' && r.is_recurring));
      const visibleHoldings=(holdings.data??[]).filter(inScope);
      const healthRows=(logs.data??[]).filter(inScope).filter(r=>r.value_boolean===true);
      setTotals({income:monthly.filter(r=>r.transaction_type==='income').reduce((s,r)=>s+Number(r.amount),0),expenses:monthly.filter(r=>r.transaction_type==='expense').reduce((s,r)=>s+Number(r.amount),0),portfolio:visibleHoldings.reduce((s,r)=>s+Number(r.current_value),0),health:healthRows.length,trips:trips.data?.length??0,groceries:groceries.data?.length??0});
    } catch(e) { setError(e instanceof Error ? e.message : 'Could not load your overview.'); }
    finally { setLoading(false); }
  },[scope]);
  useFocusEffect(useCallback(()=>{void load()},[load]));
  return <ScrollView style={s.screen} contentContainerStyle={s.content}>
    <Text style={s.brand}>OurLife</Text><Text style={s.subtitle}>Your home, money and plans in one place.</Text>
    <View style={s.selector}>{(['Household','Akhil','Krishna'] as Scope[]).map(x=><Pressable key={x} onPress={()=>setScope(x)} style={[s.pill,scope===x&&s.active]}><Text style={[s.pillText,scope===x&&s.activeText]}>{x}</Text></Pressable>)}</View>
    {error?<Pressable onPress={()=>void load()} style={s.error}><Text style={s.errorText}>{error} · Tap to retry</Text></Pressable>:null}
    {loading?<ActivityIndicator color="#D6BE91" style={{marginTop:32}}/>:<>
      <Text style={s.section}>This month</Text><View style={s.hero}><Text style={s.label}>INCOME</Text><Text style={s.value}>{formatInr(totals.income)}</Text><View style={s.line}/><Text style={s.label}>EXPENSES</Text><Text style={s.value}>{formatInr(totals.expenses)}</Text></View>
      <Text style={s.section}>At a glance</Text><View style={s.grid}><Metric title="Portfolio value" value={formatInr(totals.portfolio)} path="/money"/><Metric title="Health check-ins" value={`${totals.health} today`} path="/health"/><Metric title="Trips" value={`${totals.trips} planned`} path="/trips"/><Metric title="Groceries" value={`${totals.groceries} pending`} path="/groceries"/></View>
    </>}
  </ScrollView>;
}
function Metric({title,value,path}:{title:string;value:string;path:string}){return <Pressable style={s.metric} onPress={()=>router.push(path as never)}><Text style={s.label}>{title.toUpperCase()}</Text><Text style={s.metricValue}>{value}</Text></Pressable>}
const s=StyleSheet.create({screen:{flex:1,backgroundColor:'#101114'},content:{padding:22,paddingTop:60,paddingBottom:40},brand:{color:'#F7F6F3',fontSize:32,fontWeight:'700',letterSpacing:-1},subtitle:{color:'#94959F',fontSize:13,marginTop:5},selector:{flexDirection:'row',gap:8,marginTop:22},pill:{backgroundColor:'#1B1C21',paddingVertical:11,paddingHorizontal:15,borderRadius:11},active:{backgroundColor:'#4A493F'},pillText:{color:'#9A9BA4',fontSize:12},activeText:{color:'#FFF'},section:{color:'#F7F6F3',fontSize:18,fontWeight:'600',marginTop:26,marginBottom:11},hero:{backgroundColor:'#202127',padding:18,borderRadius:17},label:{color:'#92939D',fontSize:10,letterSpacing:1},value:{color:'#F7F6F3',fontSize:24,fontWeight:'700',marginTop:7},line:{height:1,backgroundColor:'#36373E',marginVertical:14},grid:{flexDirection:'row',flexWrap:'wrap',gap:9},metric:{width:'48%',minHeight:86,backgroundColor:'#1B1C21',borderRadius:15,padding:14,justifyContent:'center'},metricValue:{color:'#F7F6F3',fontSize:15,fontWeight:'600',marginTop:8},error:{marginTop:16,padding:13,backgroundColor:'#442B2B',borderRadius:12},errorText:{color:'#FFD5D0',fontSize:12}});
