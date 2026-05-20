import { useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TrendingDown, TrendingUp, Check } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useStore, type Category, type IncomeSource } from '../../store/useStore';
import { CATEGORIES } from '../../lib/categories';

type Mode = 'expense' | 'income';

const INCOME_SOURCES: { id: IncomeSource; icon: string; en: string; hi: string }[] = [
  { id: 'salary',       icon: '💼', en: 'Salary',   hi: 'तनख्वाह' },
  { id: 'freelance',    icon: '💻', en: 'Freelance', hi: 'फ्रीलांस' },
  { id: 'business',     icon: '🏪', en: 'Business',  hi: 'व्यापार' },
  { id: 'gift',         icon: '🎁', en: 'Gift',      hi: 'उपहार' },
  { id: 'rent',         icon: '🏠', en: 'Rent',      hi: 'किराया' },
  { id: 'other_income', icon: '💰', en: 'Other',     hi: 'अन्य' },
];

export default function AddScreen() {
  const { addExpense, addIncome, language, members, activeMemberId, setActiveMember, envelopes, expenses } = useStore();
  const router = useRouter();

  const [mode, setMode]         = useState<Mode>('expense');
  const [category, setCategory] = useState<Category>('food');
  const [source, setSource]     = useState<IncomeSource>('salary');
  const [amount, setAmount]     = useState('');
  const [note, setNote]         = useState('');
  const [saved, setSaved]       = useState(false);

  const thisMonth = new Date().toISOString().slice(0, 7);
  const envelopeSpent = expenses
    .filter((e) => e.date.startsWith(thisMonth) && e.category === category)
    .reduce((s, e) => s + e.amount, 0);
  const envelopeBudget = envelopes.find((e) => e.id === category)?.budget ?? 0;
  const envelopeLeft   = envelopeBudget - envelopeSpent;

  function handleSave() {
    const n = Number(amount);
    if (!n || n <= 0) return;
    if (mode === 'expense') {
      addExpense({ category, amount: n, note, memberId: activeMemberId });
    } else {
      addIncome({ source, amount: n, note, memberId: activeMemberId });
    }
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      setAmount('');
      setNote('');
      router.push('/(tabs)/');
    }, 900);
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-100">
      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <View className="px-5 pt-4 pb-2">
          <Text className="text-xl font-bold text-gray-900">
            {language === 'en' ? 'Add Transaction' : 'लेन-देन जोड़ें'}
          </Text>
        </View>

        {/* Mode toggle */}
        <View className="px-4 mb-4">
          <View className="bg-white rounded-2xl p-1 flex-row gap-1">
            <TouchableOpacity
              onPress={() => setMode('expense')}
              className={`flex-1 py-2.5 rounded-xl flex-row items-center justify-center gap-2 ${mode === 'expense' ? 'bg-rose-500' : ''}`}
            >
              <TrendingDown size={16} color={mode === 'expense' ? '#fff' : '#9ca3af'} />
              <Text className={`text-sm font-bold ml-1 ${mode === 'expense' ? 'text-white' : 'text-gray-400'}`}>
                {language === 'en' ? 'Expense' : 'खर्च'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setMode('income')}
              className={`flex-1 py-2.5 rounded-xl flex-row items-center justify-center gap-2 ${mode === 'income' ? 'bg-emerald-500' : ''}`}
            >
              <TrendingUp size={16} color={mode === 'income' ? '#fff' : '#9ca3af'} />
              <Text className={`text-sm font-bold ml-1 ${mode === 'income' ? 'text-white' : 'text-gray-400'}`}>
                {language === 'en' ? 'Income' : 'आय'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Category / Source */}
        <View className="px-4 mb-4">
          <Text className="text-[10px] text-gray-400 font-semibold uppercase ml-1 mb-2">
            {mode === 'expense'
              ? (language === 'en' ? 'Choose envelope' : 'लिफ़ाफ़ा चुनें')
              : (language === 'en' ? 'Income source' : 'आय का स्रोत')}
          </Text>
          {mode === 'expense' ? (
            <View className="flex-row flex-wrap gap-2">
              {CATEGORIES.map((cat) => {
                const env   = envelopes.find((e) => e.id === cat.id);
                const spent = expenses.filter((e) => e.date.startsWith(thisMonth) && e.category === cat.id).reduce((s, e) => s + e.amount, 0);
                const left  = (env?.budget ?? 0) - spent;
                const isSel = category === cat.id;
                return (
                  <TouchableOpacity
                    key={cat.id}
                    onPress={() => setCategory(cat.id)}
                    className={`items-center rounded-2xl py-2.5 ${isSel ? 'ring-2' : 'bg-white'}`}
                    style={{ width: '18%', backgroundColor: isSel ? cat.bg : '#fff', borderWidth: isSel ? 2 : 0, borderColor: cat.color }}
                  >
                    <Text className="text-2xl">{cat.icon}</Text>
                    <Text className="text-[8px] font-medium text-gray-500 mt-0.5">
                      {cat.id.slice(0, 5)}
                    </Text>
                    <Text className="text-[8px] font-bold" style={{ color: left < 0 ? '#f43f5e' : left < (env?.budget ?? 0) * 0.25 ? '#f59e0b' : '#22c55e' }}>
                      ₹{Math.abs(left) >= 1000 ? (Math.abs(left) / 1000).toFixed(1) + 'k' : String(Math.abs(left))}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          ) : (
            <View className="flex-row flex-wrap gap-2">
              {INCOME_SOURCES.map((src) => (
                <TouchableOpacity
                  key={src.id}
                  onPress={() => setSource(src.id)}
                  className="items-center rounded-2xl py-3"
                  style={{ width: '30%', backgroundColor: source === src.id ? '#ecfdf5' : '#fff', borderWidth: source === src.id ? 2 : 0, borderColor: '#10b981' }}
                >
                  <Text className="text-2xl">{src.icon}</Text>
                  <Text className="text-[10px] font-medium text-gray-600 mt-1">
                    {language === 'en' ? src.en : src.hi}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* Envelope hint */}
        {mode === 'expense' && (
          <View className="px-4 mb-2">
            <View className={`flex-row justify-between px-4 py-2 rounded-xl ${envelopeLeft < 0 ? 'bg-rose-50' : 'bg-gray-50'}`}>
              <Text className={`text-xs font-semibold ${envelopeLeft < 0 ? 'text-rose-500' : 'text-gray-500'}`}>
                {language === 'en' ? 'Envelope balance:' : 'लिफ़ाफ़े में:'}
              </Text>
              <Text className={`text-xs font-bold ${envelopeLeft < 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                {envelopeLeft < 0 ? '−₹' + Math.abs(envelopeLeft).toLocaleString('en-IN') + ' over!' : '₹' + envelopeLeft.toLocaleString('en-IN')}
              </Text>
            </View>
          </View>
        )}

        {/* Amount */}
        <View className="px-4 mb-4">
          <View className="bg-white rounded-2xl px-4 flex-row items-center h-16">
            <Text className={`text-2xl font-black mr-1 ${mode === 'expense' ? 'text-rose-300' : 'text-emerald-300'}`}>₹</Text>
            <TextInput
              keyboardType="numeric"
              placeholder="0"
              placeholderTextColor="#e5e7eb"
              value={amount}
              onChangeText={setAmount}
              className="flex-1 text-3xl font-black text-gray-900"
            />
          </View>
        </View>

        {/* Note */}
        <View className="px-4 mb-4">
          <TextInput
            placeholder={language === 'en' ? 'Note (optional)' : 'नोट (वैकल्पिक)'}
            placeholderTextColor="#d1d5db"
            value={note}
            onChangeText={setNote}
            className="bg-white rounded-2xl px-4 h-12 text-sm text-gray-800"
          />
        </View>

        {/* Who */}
        <View className="px-4 mb-6">
          <Text className="text-[10px] text-gray-400 font-semibold uppercase ml-1 mb-2">
            {language === 'en' ? 'Who?' : 'कौन?'}
          </Text>
          <View className="flex-row gap-2">
            {members.map((m) => (
              <TouchableOpacity
                key={m.id}
                onPress={() => setActiveMember(m.id)}
                className={`flex-row items-center rounded-full px-3 py-1.5 gap-2 ${activeMemberId === m.id ? 'bg-gray-900' : 'bg-white'}`}
              >
                <View className="w-5 h-5 rounded-full items-center justify-center" style={{ backgroundColor: m.color }}>
                  <Text className="text-[10px] font-bold text-white">{m.avatar}</Text>
                </View>
                <Text className={`text-xs font-semibold ${activeMemberId === m.id ? 'text-white' : 'text-gray-600'}`}>
                  {m.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Save */}
        <View className="px-4 pb-8">
          <TouchableOpacity
            onPress={handleSave}
            disabled={!amount || saved}
            className={`h-14 rounded-2xl items-center justify-center flex-row gap-2 ${
              saved ? 'bg-emerald-500' : !amount ? 'bg-gray-100' : mode === 'expense' ? 'bg-rose-500' : 'bg-emerald-500'
            }`}
          >
            {saved ? (
              <>
                <Check size={20} color="#fff" />
                <Text className="text-white font-bold text-lg ml-1">
                  {language === 'en' ? 'Saved!' : 'सहेजा!'}
                </Text>
              </>
            ) : (
              <>
                {mode === 'expense'
                  ? <TrendingDown size={20} color={!amount ? '#d1d5db' : '#fff'} />
                  : <TrendingUp size={20} color={!amount ? '#d1d5db' : '#fff'} />
                }
                <Text className={`font-bold text-lg ml-1 ${!amount ? 'text-gray-300' : 'text-white'}`}>
                  {mode === 'expense'
                    ? (language === 'en' ? 'Add Expense' : 'खर्च जोड़ें')
                    : (language === 'en' ? 'Add Income' : 'आय जोड़ें')}
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
