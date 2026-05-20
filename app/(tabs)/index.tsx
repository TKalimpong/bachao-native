import { ScrollView, View, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TrendingUp, TrendingDown, Globe } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useStore } from '../../store/useStore';
import { getCat } from '../../lib/categories';

function fmt(n: number) {
  return '₹' + Math.abs(n).toLocaleString('en-IN');
}

function relDate(dateStr: string, lang: 'en' | 'hi') {
  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  if (dateStr === today) return lang === 'en' ? 'Today' : 'आज';
  if (dateStr === yesterday) return lang === 'en' ? 'Yesterday' : 'कल';
  return dateStr;
}

const SOURCE_ICONS: Record<string, string> = {
  salary: '💼', freelance: '💻', business: '🏪', gift: '🎁', rent: '🏠', other_income: '💰',
};

export default function HomeScreen() {
  const { expenses, incomes, envelopes, members, language, toggleLanguage } = useStore();
  const router = useRouter();

  const thisMonth = new Date().toISOString().slice(0, 7);
  const monthExp = expenses.filter((e) => e.date.startsWith(thisMonth));
  const monthInc = incomes.filter((i) => i.date.startsWith(thisMonth));
  const totalIn  = monthInc.reduce((s, i) => s + i.amount, 0);
  const totalOut = monthExp.reduce((s, e) => s + e.amount, 0);
  const balance  = totalIn - totalOut;
  const usedPct  = totalIn > 0 ? Math.min((totalOut / totalIn) * 100, 100) : 0;

  type Tx =
    | { kind: 'expense'; data: typeof expenses[0] }
    | { kind: 'income';  data: typeof incomes[0] };
  const allTx: Tx[] = [
    ...expenses.map((e) => ({ kind: 'expense' as const, data: e })),
    ...incomes.map((i)  => ({ kind: 'income'  as const, data: i })),
  ].sort((a, b) => b.data.date.localeCompare(a.data.date)).slice(0, 8);

  const topEnvelopes = envelopes
    .map((env) => {
      const spent = monthExp.filter((e) => e.category === env.id).reduce((s, e) => s + e.amount, 0);
      return { ...env, spent, pct: env.budget > 0 ? Math.min((spent / env.budget) * 100, 100) : 0 };
    })
    .filter((e) => e.spent > 0)
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 4);

  return (
    <SafeAreaView className="flex-1 bg-gray-100">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Top bar */}
        <View className="bg-white px-5 pt-4 pb-4 flex-row items-center justify-between">
          <View>
            <Text className="text-xs text-gray-400 font-medium">
              {new Date().toLocaleString(language === 'en' ? 'en-IN' : 'hi-IN', { month: 'long', year: 'numeric' })}
            </Text>
            <Text className="text-lg font-bold text-gray-900">
              {language === 'en' ? 'Bachao' : 'बचाओ'}
            </Text>
          </View>
          <TouchableOpacity
            onPress={toggleLanguage}
            className="flex-row items-center gap-1 bg-gray-100 rounded-full px-3 py-1.5"
          >
            <Globe size={12} color="#6b7280" />
            <Text className="text-xs font-semibold text-gray-600 ml-1">
              {language === 'en' ? 'EN' : 'हि'}
            </Text>
          </TouchableOpacity>
        </View>

        <View className="px-4 mt-4 gap-4">
          {/* IN / OUT / BALANCE card */}
          <View className="bg-gray-900 rounded-3xl p-5">
            <View className="flex-row gap-3 mb-4">
              <View className="flex-1 bg-white/10 rounded-2xl p-3">
                <View className="flex-row items-center gap-1.5 mb-1">
                  <View className="w-6 h-6 rounded-full bg-emerald-400/20 items-center justify-center">
                    <TrendingUp size={14} color="#34d399" />
                  </View>
                  <Text className="text-xs text-white/60 font-medium ml-1">
                    {language === 'en' ? 'Money In' : 'आया'}
                  </Text>
                </View>
                <Text className="text-xl font-black text-emerald-400">{fmt(totalIn)}</Text>
              </View>
              <View className="flex-1 bg-white/10 rounded-2xl p-3">
                <View className="flex-row items-center gap-1.5 mb-1">
                  <View className="w-6 h-6 rounded-full bg-rose-400/20 items-center justify-center">
                    <TrendingDown size={14} color="#fb7185" />
                  </View>
                  <Text className="text-xs text-white/60 font-medium ml-1">
                    {language === 'en' ? 'Money Out' : 'गया'}
                  </Text>
                </View>
                <Text className="text-xl font-black text-rose-400">{fmt(totalOut)}</Text>
              </View>
            </View>

            <View className="border-t border-white/10 pt-4 flex-row items-center justify-between">
              <Text className="text-sm text-white/60">
                {language === 'en' ? 'Balance' : 'बचत'}
              </Text>
              <Text className={`text-2xl font-black ${balance >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {balance < 0 ? '−' : '+'}{fmt(balance)}
              </Text>
            </View>

            {/* Bar */}
            <View className="mt-3 h-2 bg-white/10 rounded-full overflow-hidden">
              <View
                className="h-full rounded-full bg-rose-400"
                style={{ width: `${usedPct}%` }}
              />
            </View>
            <Text className="text-[10px] text-white/30 mt-1 text-right">
              {Math.round(usedPct)}% {language === 'en' ? 'of income spent' : 'आय का खर्च'}
            </Text>
          </View>

          {/* Envelopes quick view */}
          {topEnvelopes.length > 0 && (
            <View>
              <View className="flex-row items-center justify-between mb-2 ml-1">
                <Text className="text-xs text-gray-400 font-semibold uppercase">
                  {language === 'en' ? 'Envelopes' : 'लिफ़ाफ़े'}
                </Text>
                <TouchableOpacity onPress={() => router.push('/(tabs)/envelopes')}>
                  <Text className="text-xs text-orange-500 font-semibold">
                    {language === 'en' ? 'All →' : 'सभी →'}
                  </Text>
                </TouchableOpacity>
              </View>
              <View className="flex-row flex-wrap gap-2">
                {topEnvelopes.map((env) => {
                  const cat = getCat(env.id as any);
                  const isOver = env.pct >= 100;
                  const isLow  = env.pct > 75 && !isOver;
                  const barColor = isOver ? '#f43f5e' : isLow ? '#f59e0b' : '#22c55e';
                  return (
                    <TouchableOpacity
                      key={env.id}
                      onPress={() => router.push('/(tabs)/envelopes')}
                      className="bg-white rounded-2xl px-4 py-3"
                      style={{ width: '47%' }}
                    >
                      <View className="flex-row items-center gap-2 mb-2">
                        <Text className="text-xl">{cat.icon}</Text>
                        <Text className="text-xs font-semibold text-gray-700 flex-1">
                          {env.id.charAt(0).toUpperCase() + env.id.slice(1)}
                        </Text>
                      </View>
                      <View className="h-1.5 bg-gray-100 rounded-full overflow-hidden mb-1.5">
                        <View className="h-full rounded-full" style={{ width: `${env.pct}%`, backgroundColor: barColor }} />
                      </View>
                      <View className="flex-row justify-between items-center">
                        <Text className="text-[10px] text-gray-400">
                          ₹{env.spent.toLocaleString('en-IN')}
                        </Text>
                        <Text className="text-xs font-bold" style={{ color: barColor }}>
                          ₹{Math.max(env.budget - env.spent, 0).toLocaleString('en-IN')} {language === 'en' ? 'left' : 'बचा'}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          {/* Recent transactions */}
          <View>
            <Text className="text-xs text-gray-400 font-semibold uppercase mb-2 ml-1">
              {language === 'en' ? 'Recent' : 'हालिया'}
            </Text>
            <View className="bg-white rounded-2xl overflow-hidden">
              {allTx.map(({ kind, data }, idx) => {
                const isLast = idx === allTx.length - 1;
                if (kind === 'expense') {
                  const cat = getCat(data.category as any);
                  return (
                    <View
                      key={data.id}
                      className={`flex-row items-center gap-3 px-4 py-3 ${!isLast ? 'border-b border-gray-50' : ''}`}
                    >
                      <View className="w-9 h-9 rounded-xl items-center justify-center shrink-0" style={{ backgroundColor: cat.bg }}>
                        <Text className="text-xl">{cat.icon}</Text>
                      </View>
                      <View className="flex-1">
                        <Text className="text-sm font-semibold text-gray-800">{data.note}</Text>
                        <Text className="text-[11px] text-gray-400">
                          {relDate(data.date, language)} · {members.find((m) => m.id === data.memberId)?.name}
                        </Text>
                      </View>
                      <Text className="text-sm font-bold text-rose-500">−{fmt(data.amount)}</Text>
                    </View>
                  );
                } else {
                  const icon = SOURCE_ICONS[(data as any).source] ?? '💰';
                  return (
                    <View
                      key={data.id}
                      className={`flex-row items-center gap-3 px-4 py-3 ${!isLast ? 'border-b border-gray-50' : ''}`}
                    >
                      <View className="w-9 h-9 rounded-xl items-center justify-center shrink-0 bg-emerald-50">
                        <Text className="text-xl">{icon}</Text>
                      </View>
                      <View className="flex-1">
                        <Text className="text-sm font-semibold text-gray-800">{data.note}</Text>
                        <Text className="text-[11px] text-gray-400">
                          {relDate(data.date, language)} · {members.find((m) => m.id === data.memberId)?.name}
                        </Text>
                      </View>
                      <Text className="text-sm font-bold text-emerald-500">+{fmt(data.amount)}</Text>
                    </View>
                  );
                }
              })}
            </View>
          </View>
        </View>
        <View className="h-4" />
      </ScrollView>
    </SafeAreaView>
  );
}
