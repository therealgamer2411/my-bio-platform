'use client';
import { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  // دالة تسجيل الدخول
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      alert(error.message);
    } else {
      router.push('/dashboard'); // توجيه للوحة التحكم عند النجاح
    }
    setLoading(false);
  };

  // دالة إنشاء حساب جديد
  const handleSignUp = async () => {
    setLoading(true);
    // 1. إنشاء الحساب
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          username: email.split('@')[0], // نستخدم الجزء الأول من الإيميل كاسم مستخدم مؤقت
          full_name: 'New User',
        },
      },
    });

    if (error) {
      alert(error.message);
    } else {
      alert('تم إنشاء الحساب! (في بيئة التطوير، يمكنك الدخول مباشرة دون تفعيل الإيميل إذا عطلت خيار Confirm Email في إعدادات Supabase)');
      // في بعض الإعدادات قد تحتاج لتسجيل الدخول يدوياً بعد الإنشاء
      await handleLogin({ preventDefault: () => {} }); 
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md">
        <h1 className="text-3xl font-bold text-center mb-6 text-gray-800">أهلاً بك 👋</h1>
        
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">البريد الإلكتروني</label>
            <input
              type="email"
              required
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">كلمة المرور</label>
            <input
              type="password"
              required
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 transition disabled:opacity-50"
          >
            {loading ? 'جاري التحميل...' : 'تسجيل الدخول'}
          </button>
        </form>

        <div className="mt-6 text-center border-t pt-4">
          <p className="text-gray-600 text-sm mb-2">ليس لديك حساب؟</p>
          <button
            onClick={handleSignUp}
            disabled={loading}
            className="text-blue-600 font-semibold hover:underline"
          >
            إنشاء حساب جديد
          </button>
        </div>
      </div>
    </div>
  );
}