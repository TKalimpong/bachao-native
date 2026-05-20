import { useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronDown, ChevronUp, Wifi } from 'lucide-react-native';
import { useStore, type Category } from '../../store/useStore';
import { getCat, CATEGORIES } from '../../lib/categories';

function fmt(n: number) {
  return '₹' + Math.abs(n).toLocaleString('en-IN');
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1)   return 'now';
  if (mins < 60)  return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24)   return `${hrs}h`;
  return `${Math.floor(hrs / 24)}d`;
}

export default function EnvelopesScreen() {
  const { expenses, envelopes, members, language, updateEnvelopeBudget, isPremium, setTab } = useStore();
  const [expanded, setExpanded] = useState<Category | null>(null);
  const [editing, setEditing]   = useState<Category | null>(null);
  const [editVal, setEditVal]   = useState('');

  const thisMonth = new Date().toISOString().slice(0, 7);
  const monthExp  = expenses.filter((e) => e.date.startsWith(thisMonth));

  const rows = CATEGORIES.map((cat) => {
    const env  = envelopes.find((e) => e.id === cat.id)!;
    const txns = monthExp.filter((e) => e.category === cat.id).sort((a, b) => b.date.localeCompare(a.date));
    const spent = txns.reduce((s, e) => s + e.amount, 0);
    const remaining = env.budget - spent;
    const pct = env.budget > 0 ? Math.min((spent / env.budget) * 100, 100) : 0;
    return { cat, env, txns, spent, remaining, pct, isLow: pct > 75 && pct < 100, isOver: remaining < 0 };
  });

  const totalBudget = rows.reduce((s, r) => s + r.env.budget, 0);
  const totalSpent  = rows.reduce((s, r) => s + r.spent, 0);

  return (
    <SafeAreaView className="flex-1 bg-gray-100">
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="px-5 pt-4 pb-2">
          <View className="flex-row items-center gap-2">
            <Text className="text-xl font-bold text-gray-900">
              {language === 'en' ? 'Envelopes' : 'लिफ़ाफ़े'}
            </Text>
            <View className="flex-row items-center bg-emerald-50 rounded-full px-2 py-0.5 gap-1">
              <Wifi size={10} color="#10b981" />
              <Text className="text-[10px] font-bold text-emerald-600 ml-0.5">
                {language === 'en' ? 'Live' : 'लाइव'}
              </Text>
            </View>
          </View>
          <Text className="text-xs text-gray-400 mt-0.5">
            {language === 'en' ? 'Shared · real-time' : 'साझा · रियल-टाइम'}
          </Text>
        </View>

        {/* Total bar */}
        <View className="px-4 mb-3">
          <View className="bg-white rounded-2xl px-4 py-3">
            <View className="flex-row justify-between items-center mb-2">
              <Text className="text-xs text-gray-500 font-medium">
                {language === 'en' ? 'Family total' : 'कुल परिवार'}
              </Text>
              <Text className="text-xs font-bold text-gray-700">
                {fmt(totalSpent)} / {fmt(totalBudget)}
              </Text>
            </View>
            <View className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <View
                className="h-full rounded-full"
                style={{
                  width: `${Math.min((totalSpent / totalBudget) * 100, 100)}%`,
                  backgroundColor: '#f97316',
                }}
              />
            </View>
          </View>
        </View>

        {/* Envelope list */}
        <View className="px-4 gap-2">
          {rows.map(({ cat, env, txns, spent, remaining, pct, isLow, isOver }) => {
            const isExp    = expanded === cat.id;
            const barColor = isOver ? '#f43f5e' : isLow ? '#f59e0b' : '#22c55e';

            return (
              <View key={cat.id} className="bg-white rounded-2xl overflow-hidden">
                <TouchableOpacity
                  className="flex-row items-center gap-3 px-4 py-3.5 active:bg-gray-50"
                  onPress={() => setExpanded(isExp ? null : cat.id)}
                >
                  <View className="w-10 h-10 rounded-xl items-center justify-center shrink-0" style={{ backgroundColor: cat.bg }}>
                    <Text className="text-xl">{cat.icon}</Text>
                  </View>

                  <View className="flex-1">
                    <View className="flex-row justify-between items-center mb-1.5">
                      <Text className="text-sm font-semibold text-gray-800">
                        {cat.id.charAt(0).toUpperCase() + cat.id.slice(1)}
                      </Text>
                      <View className="flex-row items-center gap-1.5">
                        {isOver && (
                          <View className="bg-rose-100 rounded-full px-1.5 py-0.5">
                            <Text className="text-[9px] text-rose-600 font-bold">OVER</Text>
                          </View>
                        )}
                        {isLow && !isOver && (
                          <View className="bg-amber-100 rounded-full px-1.5 py-0.5">
                            <Text className="text-[9px] text-amber-600 font-bold">LOW</Text>
                          </View>
                        )}
                        <Text className="text-sm font-black" style={{ color: barColor }}>
                          {remaining >= 0 ? fmt(remaining) : '−' + fmt(Math.abs(remaining))}
                        </Text>
                      </View>
                    </View>
                    <View className="h-2 bg-gray-100 rounded-full overflow-hidden mb-1">
                      <View className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: barColor }} />
                    </View>
                    <View className="flex-row justify-between items-center">
                      <Text className="text-[10px] text-gray-400">{fmt(spent)} spent</Text>
                      {editing === cat.id ? (
                        <TextInput
                          autoFocus
                          keyboardType="numeric"
                          value={editVal}
                          onChangeText={setEditVal}
                          onBlur={() => { if (Number(editVal) > 0) updateEnvelopeBudget(cat.id, Number(editVal)); setEditing(null); }}
                          className="text-[10px] text-gray-500 bg-gray-100 rounded px-1 w-20 text-right"
                        />
                      ) : (
                        <TouchableOpacity onPress={() => { setEditing(cat.id); setEditVal(String(env.budget)); }}>
                          <Text className="text-[10px] text-gray-300">
                            {fmt(env.budget)} budget ✏️
                          </Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  </View>

                  {isExp
                    ? <ChevronUp size={16} color="#d1d5db" />
                    : <ChevronDown size={16} color="#d1d5db" />
                  }
                </TouchableOpacity>

                {isExp && (
                  <View className="border-t border-gray-50">
                    {txns.length === 0 ? (
                      <Text className="text-xs text-gray-300 text-center py-4">
                        {language === 'en' ? 'No spending yet' : 'अभी कोई खर्च नहीं'}
                      </Text>
                    ) : (
                      txns.map((tx) => {
                        const member = members.find((m) => m.id === tx.memberId);
                        return (
                          <View key={tx.id} className="flex-row items-center gap-3 px-4 py-2.5 bg-gray-50/50">
                            <View className="w-7 h-7 rounded-full items-center justify-center shrink-0" style={{ backgroundColor: member?.color ?? '#9ca3af' }}>
                              <Text className="text-xs font-bold text-white">{member?.avatar}</Text>
                            </View>
                            <View className="flex-1">
                              <Text className="text-xs font-semibold text-gray-700">{tx.note}</Text>
                              <Text className="text-[10px] text-gray-400">{member?.name} · {timeAgo(tx.date)}</Text>
                            </View>
                            <Text className="text-xs font-bold text-rose-500">−{fmt(tx.amount)}</Text>
                          </View>
                        );
                      })
                    )}
                    <TouchableOpacity
                      onPress={() => useStore.setState({ currentTab: 'add' })}
                      className="py-2.5 items-center bg-orange-50/50"
                    >
                      <Text className="text-xs text-orange-500 font-semibold">
                        + {language === 'en' ? `Add to ${cat.id}` : `${cat.id} में जोड़ें`}
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            );
          })}
        </View>

        {/* Family activity */}
        <View className="px-4 mt-3 mb-4">
          <View className="bg-gray-900 rounded-2xl p-4">
            <View className="flex-row items-center gap-2 mb-3">
              <View className="w-2 h-2 bg-emerald-400 rounded-full" />
              <Text className="text-xs text-white/60 font-semibold uppercase ml-1">
                {language === 'en' ? 'Family Activity' : 'परिवार की गतिविधि'}
              </Text>
            </View>
            {expenses.slice(0, 4).map((tx) => {
              const member = members.find((m) => m.id === tx.memberId);
              const cat = getCat(tx.category);
              return (
                <View key={tx.id} className="flex-row items-center gap-2 mb-2">
                  <View className="w-6 h-6 rounded-full items-center justify-center shrink-0" style={{ backgroundColor: member?.color ?? '#9ca3af' }}>
                    <Text className="text-[10px] font-bold text-white">{member?.avatar}</Text>
                  </View>
                  <Text className="text-xs text-white/70 flex-1">
                    <Text className="text-white font-semibold">{member?.name}</Text>
                    {' spent '}
                    <Text className="text-rose-400 font-semibold">{fmt(tx.amount)}</Text>
                    {` from ${cat.icon} ${tx.category}`}
                  </Text>
                  <Text className="text-[10px] text-white/30">{timeAgo(tx.date)}</Text>
                </View>
              );
            })}
            {!isPremium && (
              <TouchableOpacity
                onPress={() => setTab('premium')}
                className="mt-3 py-2 bg-orange-500/20 rounded-xl items-center"
              >
                <Text className="text-xs text-orange-400 font-bold">
                  {language === 'en' ? 'Unlock real-time sync → Pro' : 'रियल-टाइम सिंक → प्रो'}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
