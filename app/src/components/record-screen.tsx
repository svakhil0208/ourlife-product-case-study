import { getHouseholdContext, formatInr } from '@/lib/household';
import { supabase } from '@/lib/supabase';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

export type Field = { key: string; label: string; placeholder?: string; numeric?: boolean; boolean?: boolean; required?: boolean; multiline?: boolean; defaultValue?: string; options?: string[] };
export type RecordScreenProps = { title: string; subtitle: string; table: string; fields: Field[]; select: string; order?: string; sharedDefault?: boolean; privateOnly?: boolean; habitCheckins?: boolean; fixedValues?: Record<string, unknown>; onRowPress?: (row: Record<string, any>) => void; onSaved?: () => void; rowTitle: (row: Record<string, any>) => string; rowDetail?: (row: Record<string, any>) => string; rowValue?: (row: Record<string, any>) => string; canToggle?: { key: string; label: string }; emptyTitle: string };

export function RecordScreen(props: RecordScreenProps) {
  const [rows, setRows] = useState<Record<string, any>[]>([]);
  const [context, setContext] = useState<{ householdId: string; userId: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [visible, setVisible] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [scope, setScope] = useState<'private' | 'shared'>(props.sharedDefault ? 'shared' : 'private');
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const ctx = await getHouseholdContext(); setContext(ctx);
      let query = supabase.from(props.table).select(props.select).eq('household_id', ctx.householdId);
      if (props.order) query = query.order(props.order, { ascending: false });
      const { data, error: queryError } = await query.limit(100);
      if (queryError) throw queryError;
      const baseRows = (data ?? []) as unknown as Record<string, any>[];
      if (props.habitCheckins && baseRows.length) {
        const ids = baseRows.map(row => row.id);
        const { data: logs, error: logError } = await supabase.from('habit_logs').select('habit_id').in('habit_id', ids).eq('user_id', ctx.userId).eq('log_date', new Date().toISOString().slice(0,10)).eq('completed', true);
        if (logError) throw logError;
        const done = new Set((logs ?? []).map(log => log.habit_id));
        setRows(baseRows.map(row => ({ ...row, completed: done.has(row.id) })));
      } else setRows(baseRows);
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not load records.'); }
    finally { setLoading(false); }
  }, [props.table, props.select, props.order]);
  useFocusEffect(useCallback(() => { void refresh(); }, [refresh]));

  function openForm(row?: Record<string, any>) {
    setEditingId(row?.id ?? null);
    setValues(Object.fromEntries(props.fields.map(f => {
      const value = row?.[f.key];
      return [f.key, value == null ? (f.defaultValue ?? '') : f.boolean ? (value ? 'Yes' : 'No') : String(value)];
    })));
    setScope(row?.visibility === 'shared' ? 'shared' : props.sharedDefault ? 'shared' : 'private');
    setVisible(true);
  }
  async function save() {
    if (!context) return;
    for (const field of props.fields) if (field.required && !values[field.key]?.trim()) { Alert.alert('Missing information', `${field.label} is required.`); return; }
    setSaving(true);
    try {
      const record: Record<string, unknown> = editingId ? {} : { household_id: context.householdId, owner_id: context.userId };
      record.visibility = props.privateOnly ? 'private' : scope;
      if (!editingId) Object.assign(record, props.fixedValues ?? {});
      for (const field of props.fields) {
        const raw = values[field.key]?.trim();
        if (raw) record[field.key] = field.numeric ? Number(raw) : field.boolean ? raw === 'Yes' : raw;
      }
      const { error: writeError } = editingId
        ? await supabase.from(props.table).update(record).eq('id', editingId)
        : await supabase.from(props.table).insert(record);
      if (writeError) throw writeError;
      setVisible(false); setEditingId(null); await refresh(); props.onSaved?.();
    } catch (e) { Alert.alert('Could not save', e instanceof Error ? e.message : 'Please try again.'); }
    finally { setSaving(false); }
  }
  async function remove(row: Record<string, any>) {
    Alert.alert('Delete this record?', props.rowTitle(row), [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: async () => {
      const { error: deleteError } = await supabase.from(props.table).delete().eq('id', row.id);
      if (deleteError) Alert.alert('Could not delete', deleteError.message); else void refresh();
    } }]);
  }
  async function toggle(row: Record<string, any>) {
    if (!props.canToggle) return;
    if (props.habitCheckins && context) {
      const today = new Date().toISOString().slice(0,10);
      const result = row.completed
        ? await supabase.from('habit_logs').delete().eq('habit_id', row.id).eq('user_id', context.userId).eq('log_date', today)
        : await supabase.from('habit_logs').upsert({ habit_id: row.id, user_id: context.userId, log_date: today, completed: true }, { onConflict: 'habit_id,user_id,log_date' });
      if (result.error) Alert.alert('Could not update habit', result.error.message); else void refresh();
      return;
    }
    const { error: updateError } = await supabase.from(props.table).update({ [props.canToggle.key]: !row[props.canToggle.key] }).eq('id', row.id);
    if (updateError) Alert.alert('Could not update', updateError.message); else void refresh();
  }

  return <ScrollView style={s.screen} contentContainerStyle={s.content}>
    <View style={s.header}><View style={{ flex: 1 }}><Text style={s.title}>{props.title}</Text><Text style={s.subtitle}>{props.subtitle}</Text></View><Pressable accessibilityRole="button" onPress={openForm} style={s.add}><Text style={s.addText}>＋</Text></Pressable></View>
    {error ? <View style={s.error}><Text style={s.errorText}>{error}</Text><Pressable onPress={() => void refresh()}><Text style={s.retry}>Retry</Text></Pressable></View> : null}
    {loading ? <ActivityIndicator style={{ marginTop: 34 }} color="#D6BE91" /> : rows.length === 0 ? <View style={s.empty}><Text style={s.emptyTitle}>{props.emptyTitle}</Text><Text style={s.muted}>Tap + to add your first record.</Text></View> : rows.map(row => <Pressable key={row.id} style={s.card} onPress={() => props.onRowPress ? props.onRowPress(row) : props.canToggle ? void toggle(row) : openForm(row)} onLongPress={() => void remove(row)}>
      <View style={s.dot}/><View style={{ flex: 1 }}><Text style={s.rowTitle}>{props.rowTitle(row)}</Text>{props.rowDetail ? <Text style={s.muted}>{props.rowDetail(row)}</Text> : null}</View>{props.rowValue ? <Text style={s.value}>{props.rowValue(row)}</Text> : null}
      {props.canToggle ? <Text style={s.check}>{row[props.canToggle.key] ? '✓' : '○'}</Text> : null}
    </Pressable>)}
    <Text style={s.hint}>{props.canToggle ? `Tap an item to ${props.canToggle.label.toLowerCase()}. Press and hold to delete.` : 'Press and hold a record to delete it.'}</Text>
    <Modal visible={visible} transparent animationType="slide" onRequestClose={() => { setVisible(false); setEditingId(null); }}><View style={s.overlay}><View style={s.sheet}><Text style={s.formTitle}>{editingId ? 'Edit record' : `Add ${props.title.toLowerCase().replace(/s$/, '')}`}</Text><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 12 }}>{props.fields.map(field => field.options ? <View key={field.key} style={s.scopeRow}>{field.options.map(option => <Pressable key={option} style={[s.scope, values[field.key] === option && s.scopeActive]} onPress={() => setValues(prev => ({ ...prev, [field.key]: option }))}><Text style={s.scopeText}>{option.replaceAll('_', ' ')}</Text></Pressable>)}</View> : <TextInput key={field.key} value={values[field.key] ?? ''} onChangeText={value => setValues(prev => ({ ...prev, [field.key]: value }))} placeholder={field.placeholder ?? field.label} placeholderTextColor="#747681" keyboardType={field.numeric ? 'decimal-pad' : 'default'} multiline={field.multiline} style={[s.input, field.multiline && { minHeight: 80, textAlignVertical: 'top' }]} />)}</ScrollView>
      {!props.privateOnly && <View style={s.scopeRow}><Pressable style={[s.scope, scope === 'private' && s.scopeActive]} onPress={() => setScope('private')}><Text style={s.scopeText}>Private</Text></Pressable><Pressable style={[s.scope, scope === 'shared' && s.scopeActive]} onPress={() => setScope('shared')}><Text style={s.scopeText}>Shared</Text></Pressable></View>}
      <View style={s.actions}><Pressable onPress={() => { setVisible(false); setEditingId(null); }} style={s.cancel}><Text style={s.cancelText}>Cancel</Text></Pressable><Pressable disabled={saving} onPress={() => void save()} style={s.save}>{saving ? <ActivityIndicator color="#101114"/> : <Text style={s.saveText}>{editingId ? 'Save changes' : 'Save'}</Text>}</Pressable></View></View></View></Modal>
  </ScrollView>;
}

export const moneyValue = (row: Record<string, any>) => `${row.transaction_type === 'income' ? '+' : '−'}${formatInr(Number(row.amount))}`;
const s = StyleSheet.create({ screen:{flex:1,backgroundColor:'#101114'},content:{padding:23,paddingTop:62,paddingBottom:40},header:{flexDirection:'row',alignItems:'center',gap:14,marginBottom:25},title:{color:'#F7F6F3',fontSize:32,fontWeight:'700',letterSpacing:-1},subtitle:{color:'#94959F',fontSize:13,marginTop:5},add:{width:44,height:44,borderRadius:15,backgroundColor:'#D6BE91',alignItems:'center',justifyContent:'center'},addText:{fontSize:27,color:'#17171A'},empty:{padding:22,backgroundColor:'#1B1C21',borderRadius:17,marginTop:10},emptyTitle:{color:'#F7F6F3',fontSize:17,fontWeight:'600',marginBottom:6},muted:{color:'#92939D',fontSize:12,marginTop:4},card:{backgroundColor:'#1B1C21',borderRadius:15,padding:15,marginBottom:9,flexDirection:'row',alignItems:'center',gap:12,minHeight:63},dot:{width:8,height:8,borderRadius:4,backgroundColor:'#D6BE91'},rowTitle:{color:'#F7F6F3',fontSize:14,fontWeight:'600'},value:{color:'#E6E0D4',fontSize:13,fontWeight:'600'},check:{color:'#D6BE91',fontSize:18},hint:{color:'#62636C',fontSize:10,textAlign:'center',marginTop:13},error:{padding:14,backgroundColor:'#442B2B',borderRadius:12},errorText:{color:'#FFD5D0',fontSize:12},retry:{color:'#FFFFFF',marginTop:8},overlay:{flex:1,justifyContent:'flex-end',backgroundColor:'#0009'},sheet:{backgroundColor:'#1B1C21',padding:22,paddingBottom:32,borderTopLeftRadius:24,borderTopRightRadius:24,maxHeight:'88%',gap:14},formTitle:{color:'#FFFFFF',fontSize:22,fontWeight:'700'},input:{backgroundColor:'#26272E',borderRadius:12,color:'#FFFFFF',padding:14,fontSize:14},scopeRow:{flexDirection:'row',gap:8},scope:{flex:1,padding:12,borderRadius:10,alignItems:'center',backgroundColor:'#292A31'},scopeActive:{backgroundColor:'#4A493F'},scopeText:{color:'#FFFFFF',fontSize:13},actions:{flexDirection:'row',gap:10},cancel:{flex:1,padding:14,alignItems:'center'},cancelText:{color:'#CACAD0'},save:{flex:1,padding:14,alignItems:'center',backgroundColor:'#D6BE91',borderRadius:11},saveText:{color:'#17171A',fontWeight:'700'}});
