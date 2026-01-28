import { supabase } from '@/lib/supabaseClient';
import BlockRenderer from '@/components/BlockRenderer';
import { notFound } from 'next/navigation';
import { CheckBadgeIcon } from '@heroicons/react/24/solid'; // سنحتاج لتثبيت هذا لاحقاً، أو استخدم أيقونة عادية

// 1. إعداد الـ SEO الديناميكي (عشان لما الرابط يتشير يظهر الاسم والصورة)
export async function generateMetadata({ params }) {
  const { username } = await params;
  
  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, biography, avatar_url')
    .eq('username', username)
    .single();

  if (!profile) return { title: 'User Not Found' };

  return {
    title: `${profile.full_name} (@${username}) | MyBio`,
    description: profile.biography || `Check out ${profile.full_name}'s links and content.`,
    openGraph: {
      images: [profile.avatar_url || 'https://via.placeholder.com/800'],
    },
  };
}

// 2. مكون الصفحة الرئيسي
export default async function UserProfile({ params }) {
  // انتظار البارامترات (تحديث Next.js الجديد يتطلب await)
  const { username } = await params;

  // جلب البيانات من Supabase
  const { data: profile, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('username', username)
    .single();

  // إذا لم يوجد مستخدم بهذا الاسم، اعرض صفحة 404
  if (error || !profile) {
    return notFound();
  }

  // إعداد الألوان (مع قيم افتراضية)
  const bgColor = profile.background_color || '#f3f4f6';
  const textColor = profile.theme_color === '#ffffff' ? '#000' : '#1f2937';

  return (
    <div 
      className="min-h-screen w-full flex flex-col items-center py-12 px-4 transition-colors duration-500"
      style={{ backgroundColor: bgColor, color: textColor }}
    >
      
      {/* --- منطقة البروفايل (Header) --- */}
      <header className="flex flex-col items-center mb-10 text-center max-w-md mx-auto animate-fade-in-down">
        
        {/* الصورة الشخصية */}
        <div className="relative group">
          <div className="w-28 h-28 rounded-full overflow-hidden border-4 border-white shadow-xl mb-4 transform transition hover:scale-105">
            <img 
              src={profile.avatar_url || "https://api.dicebear.com/9.x/avataaars/svg?seed=" + username} 
              alt={profile.full_name} 
              className="w-full h-full object-cover"
            />
          </div>
          {/* أيقونة التوثيق (Pro Feature Idea) */}
          <div className="absolute bottom-4 right-0 bg-blue-500 text-white rounded-full p-1 border-2 border-white">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
              <path fillRule="evenodd" d="M8.603 3.799A4.49 4.49 0 0112 2.25c1.357 0 2.573.6 3.397 1.549a4.49 4.49 0 013.498 1.307 4.491 4.491 0 011.307 3.497A4.49 4.49 0 0121.75 12a4.49 4.49 0 01-1.549 3.397 4.491 4.491 0 01-1.307 3.497 4.491 4.491 0 01-3.497 1.307A4.49 4.49 0 0112 21.75a4.49 4.49 0 01-3.397-1.549 4.49 4.49 0 01-3.498-1.306 4.491 4.491 0 01-1.307-3.498A4.49 4.49 0 012.25 12c0-1.357.6-2.573 1.549-3.397a4.49 4.49 0 011.307-3.497 4.491 4.491 0 013.497-1.307zm7.007 6.387a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z" clipRule="evenodd" />
            </svg>
          </div>
        </div>

        {/* الاسم والنبذة */}
        <h1 className="text-2xl font-bold tracking-tight mb-1">{profile.full_name}</h1>
        <p className="text-sm opacity-80 font-medium max-w-xs">{profile.biography}</p>
        
        {/* الأيقونات الاجتماعية الصغيرة (تحت الاسم مباشرة) */}
        <div className="flex gap-4 mt-4 opacity-70">
           {/* يمكن إضافة روابط ثابتة هنا لاحقاً */}
        </div>
      </header>

      {/* --- منطقة البلوكات (The Engine) --- */}
      <main className="w-full max-w-lg">
        <BlockRenderer blocks={profile.blocks} />
      </main>

      {/* --- تذييل الصفحة --- */}
      <footer className="mt-16 text-center text-xs opacity-50 pb-6 hover:opacity-100 transition-opacity">
        <a href="/" className="font-semibold hover:underline">Create your own page on MyBio</a>
      </footer>

    </div>
  );
}