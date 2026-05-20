import { ScrollView, View, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { UserPlus, Crown, Shield, User } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useStore } from '../../store/useStore';
import { getCat } from '../../lib/categories';

function fmt(n: number) { return '₹' + n.toLocaleString('en-IN'); }

const MEMBER_BUDGET: Record<string, number> = { m1: 15000, m2: 10000, m3: 3000 };
const RoleIcon = { owner: Crown, adult: Shield, child: User };
const RoleLabel = { owner: { en: 'Owner', hi: 'मुखिया' }, adult: { en: 'Adult', hi: 'बड़े' }, child: { en: 'Child', hi: 'बच्चा' } };

export default function FamilyScreen() {
  const { members, expenses, incomes, language, isPremium } = useStore();
  const router = useRouter();

  const thisMonth  = new Date().toISOString().slice(0, 7);
  const monthExp   = expenses.filter((e) => e.date.startsWith(thisMonth));
  const monthInc   = incomes.filter((i) => i.date.startsWith(thisMonth));

  return (
    <SafeAreaView className="flex-1 bg-gray-100">
      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="px-5 pt-4 pb-2 flex-row items-center justify-between">
          <Text className="text-xl font-bold text-gray-900">
            {language === 'en' ? 'Family' : 'परिवार'}
          </Text>
          <TouchableOpacity
            onPress={() => router.push('/(tabs)/premium')}
            className="flex-row items-center bg-orange-50 rounded-full px-3 py-1.5 gap-1"
          >
            <UserPlus size={14} color="#ea580c" />
            <Text className="text-xs text-orange-600 font-semibold ml-1">
              {language === 'en' ? 'Invite' : 'जोड़ें'}
            </Text>
          </TouchableOpacity>
        </View>

        <View className="px-4 gap-3">
          {members.map((m) => {
            const Icon        = RoleIcon[m.role];
            const budget      = MEMBER_BUDGET[m.id] ?? 10000;
            const memberExp   = monthExp.filter((e) => e.memberId === m.id);
            const memberInc   = monthInc.filter((i) => i.memberId === m.id);
            const spent       = memberExp.reduce((s, e) => s + e.amount, 0);
            const earned      = memberInc.reduce((s, i) => s + i.amount, 0);
            const pct         = Math.min((spent / budget) * 100, 100);
            const topExp      = [...memberExp].sort((a, b) => b.amount - a.amount).slice(0, 3);

            return (
              <View key={m.id} className="bg-white rounded-2xl p-4">
                <View className="flex-row items-center gap-3 mb-3">
                  <View className="w-12 h-12 rounded-2xl items-center justify-center shrink-0" style={{ backgroundColor: m.color }}>
                    <Text className="text-lg font-bold text-white">{m.avatar}</Text>
                  </View>
                  <View className="flex-1">
                    <View className="flex-row items-center gap-1.5">
                      <Text className="font-bold text-gray-900">{m.name}</Text>
                      <View className="flex-row items-center rounded-full px-1.5 py-0.5 gap-0.5" style={{ backgroundColor: m.color + '22' }}>
                        <Icon size={10} color={m.color} />
                        <Text className="text-[10px] font-semibold ml-0.5" style={{ color: m.color }}>
                          {RoleLabel[m.role][language]}
                        </Text>
                      </View>
                    </View>
                    <View className="flex-row gap-3 mt-0.5">
                      {earned > 0 && <Text className="text-xs text-emerald-500 font-semibold">+{fmt(earned)}</Text>}
                      <Text className="text-xs text-gray-400">{fmt(spent)} {language === 'en' ? 'spent' : 'खर्च'}</Text>
                    </View>
                  </View>
                  <View className="items-end">
                    <Text className="text-xs text-gray-400">{language === 'en' ? 'left' : 'बचा'}</Text>
                    <Text className="text-sm font-bold" style={{ color: spent > budget ? '#ef4444' : '#22c55e' }}>
                      {fmt(Math.max(budget - spent, 0))}
                    </Text>
                  </View>
                </View>

                <View className="h-2 bg-gray-100 rounded-full overflow-hidden mb-3">
                  <View className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: spent > budget ? '#ef4444' : m.color }} />
                </View>

                {topExp.map((e) => {
                  const cat = getCat(e.category);
                  return (
                    <View key={e.id} className="flex-row items-center gap-2 mb-1">
                      <Text className="text-base">{cat.icon}</Text>
                      <Text className="text-xs text-gray-600 flex-1">{e.note}</Text>
                      <Text className="text-xs font-semibold text-rose-500">−{fmt(e.amount)}</Text>
                    </View>
                  );
                })}
              </View>
            );
          })}

          {/* Invite CTA */}
          {!isPremium && (
            <TouchableOpacity
              onPress={() => router.push('/(tabs)/premium')}
              className="bg-white rounded-2xl p-4 flex-row items-center gap-3 border-2 border-dashed border-gray-200"
            >
              <View className="w-12 h-12 rounded-2xl bg-gray-50 items-center justify-center">
                <UserPlus size={20} color="#d1d5db" />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-semibold text-gray-500">
                  {language === 'en' ? 'Add more members' : 'और सदस्य जोड़ें'}
                </Text>
                <Text className="text-xs text-orange-500 font-semibold">
                  {language === 'en' ? 'Upgrade to Bachao Pro →' : 'बचाओ प्रो अपग्रेड करें →'}
                </Text>
              </View>
            </TouchableOpacity>
          )}

          {/* UPI banner */}
          <View className="bg-orange-500 rounded-2xl p-4 flex-row items-center gap-3 mb-4">
            <View className="w-10 h-10 rounded-xl bg-white/20 items-center justify-center shrink-0">
              <Text className="text-xl">💳</Text>
            </View>
            <View className="flex-1">
              <Text className="text-white font-semibold text-sm">
                {language === 'en' ? 'Link UPI' : 'UPI जोड़ें'}
              </Text>
              <Text className="text-white/70 text-xs">
                {language === 'en' ? 'Auto-import transactions' : 'स्वत: लेन-देन जोड़ें'}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => router.push('/(tabs)/premium')}
              className="bg-white rounded-full px-3 py-1.5"
            >
              <Text className="text-orange-600 text-xs font-bold">
                {language === 'en' ? 'Soon' : 'जल्द'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
