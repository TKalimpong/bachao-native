import { useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Check, Zap, Star } from 'lucide-react-native';
import { useStore } from '../../store/useStore';

const PLANS = [
  {
    id: 'plus', name: 'Bachao Plus', nameHi: 'बचाओ प्लस', price: '₹99', color: '#8b5cf6',
    features: [
      { en: 'Up to 6 family members', hi: '6 सदस्य तक' },
      { en: 'Full reports & analytics', hi: 'पूरी रिपोर्ट' },
      { en: 'Receipt scanner (OCR)', hi: 'बिल स्कैन' },
      { en: 'No ads', hi: 'कोई विज्ञापन नहीं' },
    ],
  },
  {
    id: 'pro', name: 'Bachao Pro', nameHi: 'बचाओ प्रो', price: '₹199', color: '#f97316', popular: true,
    features: [
      { en: 'Up to 10 family members', hi: '10 सदस्य तक' },
      { en: 'UPI auto-sync', hi: 'UPI ऑटो-सिंक' },
      { en: 'AI spending advice', hi: 'AI सुझाव' },
      { en: 'CSV export & custom categories', hi: 'CSV एक्सपोर्ट' },
    ],
  },
];

const INCLUDED = [
  { icon: '🔒', en: 'Bank-grade encryption', hi: 'बैंक-स्तरीय सुरक्षा' },
  { icon: '🇮🇳', en: 'Data stored in India (DPDP Act)', hi: 'डेटा भारत में' },
  { icon: '📴', en: 'Works offline', hi: 'ऑफलाइन काम करता है' },
  { icon: '🔄', en: 'UPI auto-sync (Phase 2)', hi: 'UPI ऑटो-सिंक (जल्द)' },
  { icon: '👨‍👩‍👧', en: 'Family sharing with roles', hi: 'परिवार साझाकरण' },
];

export default function PremiumScreen() {
  const { language, isPremium } = useStore();
  const [selected, setSelected] = useState<'plus' | 'pro'>('pro');
  const [buying, setBuying] = useState(false);

  function handleBuy() {
    setBuying(true);
    setTimeout(() => { setBuying(false); useStore.setState({ isPremium: true }); }, 1500);
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-100">
      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="px-5 pt-4 pb-2">
          <View className="flex-row items-center gap-2">
            <Zap size={20} color="#facc15" fill="#facc15" />
            <Text className="text-xl font-bold text-gray-900 ml-1">
              {language === 'en' ? 'Go Premium' : 'प्रीमियम बनें'}
            </Text>
          </View>
          <Text className="text-sm text-gray-400 mt-0.5">
            {language === 'en' ? 'Unlock everything. Cancel anytime.' : 'सब अनलॉक करें। कभी भी रद्द।'}
          </Text>
        </View>

        {/* Plan cards */}
        <View className="px-4 flex-row gap-3 mb-4">
          {PLANS.map((plan) => (
            <TouchableOpacity
              key={plan.id}
              onPress={() => setSelected(plan.id as any)}
              className="flex-1 rounded-2xl p-4"
              style={{
                backgroundColor: selected === plan.id ? plan.color + '11' : '#fff',
                borderWidth: selected === plan.id ? 2 : 0,
                borderColor: plan.color,
              }}
            >
              {plan.popular && (
                <View className="absolute -top-2.5 right-3 rounded-full px-2 py-0.5" style={{ backgroundColor: plan.color }}>
                  <Text className="text-[10px] font-bold text-white">
                    {language === 'en' ? 'POPULAR' : 'लोकप्रिय'}
                  </Text>
                </View>
              )}
              <Text className="font-bold text-sm text-gray-900 mb-0.5">
                {language === 'en' ? plan.name : plan.nameHi}
              </Text>
              <View className="flex-row items-baseline gap-0.5 mb-3">
                <Text className="text-2xl font-black" style={{ color: plan.color }}>{plan.price}</Text>
                <Text className="text-xs text-gray-400">/mo</Text>
              </View>
              {plan.features.map((f) => (
                <View key={f.en} className="flex-row items-center gap-1.5 mb-1">
                  <Check size={12} color={plan.color} />
                  <Text className="text-[11px] text-gray-600 ml-0.5">
                    {language === 'en' ? f.en : f.hi}
                  </Text>
                </View>
              ))}
            </TouchableOpacity>
          ))}
        </View>

        {/* CTA */}
        <View className="px-4 mb-4">
          {isPremium ? (
            <View className="bg-green-50 border border-green-200 rounded-2xl p-4 flex-row items-center gap-3">
              <View className="w-10 h-10 bg-green-500 rounded-xl items-center justify-center">
                <Check size={20} color="#fff" />
              </View>
              <View>
                <Text className="font-bold text-green-800 text-sm">
                  {language === 'en' ? "You're a Pro member!" : 'आप प्रो सदस्य हैं!'}
                </Text>
                <Text className="text-xs text-green-600">
                  {language === 'en' ? 'All features unlocked' : 'सभी फीचर अनलॉक'}
                </Text>
              </View>
            </View>
          ) : (
            <>
              <TouchableOpacity
                onPress={handleBuy}
                disabled={buying}
                className="h-14 rounded-2xl items-center justify-center flex-row gap-2 bg-orange-500"
              >
                {buying
                  ? <ActivityIndicator color="#fff" />
                  : (
                    <>
                      <Zap size={20} color="#fff" fill="#fff" />
                      <Text className="text-white font-bold text-lg ml-1">
                        {language === 'en'
                          ? `Start ${selected === 'pro' ? '₹199' : '₹99'}/mo`
                          : `शुरू करें ${selected === 'pro' ? '₹199' : '₹99'}/माह`}
                      </Text>
                    </>
                  )}
              </TouchableOpacity>
              <Text className="text-center text-xs text-gray-400 mt-2">
                {language === 'en' ? '7-day free trial · Cancel anytime' : '7 दिन मुफ़्त · कभी भी रद्द'}
              </Text>
            </>
          )}
        </View>

        {/* Included */}
        <View className="px-4 mb-4">
          <Text className="text-xs text-gray-400 font-semibold uppercase ml-1 mb-2">
            {language === 'en' ? 'Everything included' : 'सब कुछ शामिल'}
          </Text>
          <View className="bg-white rounded-2xl overflow-hidden">
            {INCLUDED.map((item, i) => (
              <View key={item.en} className={`flex-row items-center gap-3 px-4 py-3 ${i < INCLUDED.length - 1 ? 'border-b border-gray-50' : ''}`}>
                <Text className="text-lg">{item.icon}</Text>
                <Text className="text-sm text-gray-700">
                  {language === 'en' ? item.en : item.hi}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Testimonials */}
        <View className="px-4 mb-6">
          <View className="flex-row gap-3">
            {[
              { name: 'Shreya M.', city: 'Mumbai', en: '"Saved ₹8,000 in first month!"', hi: '"पहले महीने ₹8,000 बचाए!"' },
              { name: 'Vikram S.', city: 'Bangalore', en: '"Perfect for joint families"', hi: '"संयुक्त परिवार के लिए बेस्ट"' },
            ].map((t) => (
              <View key={t.name} className="flex-1 bg-white rounded-2xl p-4">
                <View className="flex-row mb-1">
                  {[...Array(5)].map((_, i) => <Star key={i} size={10} color="#f59e0b" fill="#f59e0b" />)}
                </View>
                <Text className="text-xs text-gray-700 italic mb-2">
                  {language === 'en' ? t.en : t.hi}
                </Text>
                <Text className="text-[10px] font-bold text-gray-400">{t.name} · {t.city}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
