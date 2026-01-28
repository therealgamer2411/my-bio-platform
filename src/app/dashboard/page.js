'use client';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useRouter } from 'next/navigation';
import BlockRenderer from '@/components/BlockRenderer';
import { Trash2, Plus, Save, GripVertical, Upload, Palette } from 'lucide-react';

// 🎨 1. نظام القوالب (Themes System)
// يمكنك إضافة المزيد من القوالب هنا بسهولة
const THEMES = [
  { id: 'modern', name: 'عصري (أبيض)', bg: '#ffffff', text: '#1f2937', card: '#f3f4f6' },
  { id: 'dark', name: 'ليلي (فخم)', bg: '#111827', text: '#f9fafb', card: '#1f2937' },
  { id: 'ocean', name: 'محيطي', bg: '#ecfeff', text: '#164e63', card: '#cffafe' },
  { id: 'sunset', name: 'غروب', bg: '#fff1f2', text: '#881337', card: '#ffe4e6' },
];

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState({ blocks: [], background_color: '#ffffff', theme_color: '#000000' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push('/login'); return; }
      setUser(user);

      const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      if (data) setProfile({ ...data, blocks: data.blocks || [] });
      setLoading(false);
    };
    checkUser();
  }, [router]);

  // 📸 2. دالة رفع الصورة (Image Upload Logic)
  const uploadAvatar = async (event) => {
    try {
      setUploading(true);
      if (!event.target.files || event.target.files.length === 0) return;

      const file = event.target.files[0];
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}-${Math.random()}.${fileExt}`;
      const filePath = `${fileName}`;

      // رفع الملف إلى Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // الحصول على الرابط العلني
      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      // تحديث البروفايل بالرابط الجديد
      setProfile({ ...profile, avatar_url: publicUrl });
      alert('تم رفع الصورة بنجاح! لا تنس حفظ التغييرات.');
    } catch (error) {
      alert('فشل الرفع: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  // دالة تطبيق القالب
  const applyTheme = (theme) => {
    setProfile({
      ...profile,
      background_color: theme.bg,
      theme_color: theme.text, 
      // يمكننا توسيع هذا لتلوين الأزرار أيضاً
    });
  };

  const addBlock = (type) => {
    const newBlock = {
      type,
      id: crypto.randomUUID(),
      data: type === 'header' ? { text: 'عنوان جديد', level: 'h2' } 
          : type === 'link' ? { title: 'رابط جديد', url: '', style: 'solid', color: '#000000' }
          : { url: '' }
    };
    setProfile({ ...profile, blocks: [...profile.blocks, newBlock] });
  };

  const removeBlock = (index) => {
    const newBlocks = [...profile.blocks];
    newBlocks.splice(index, 1);
    setProfile({ ...profile, blocks: newBlocks });
  };

  const updateBlock = (index, field, value) => {
    const newBlocks = [...profile.blocks];
    newBlocks[index].data[field] = value;
    setProfile({ ...profile, blocks: newBlocks });
  };

  const saveChanges = async () => {
    setSaving(true);
    const { error } = await supabase
      .from('profiles')
      .update({ 
        blocks: profile.blocks,
        full_name: profile.full_name,
        avatar_url: profile.avatar_url, // حفظ رابط الصورة
        background_color: profile.background_color,
        theme_color: profile.theme_color,
        updated_at: new Date()
      })
      .eq('id', user.id);

    if (error) alert('حدث خطأ!');
    else alert('تم الحفظ! 🎉');
    setSaving(false);
  };

  if (loading) return <div className="text-center mt-20">جاري التحميل...</div>;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row h-screen overflow-hidden">
      
      {/* === المحرر (Editor) === */}
      <div className="w-full md:w-1/2 flex flex-col h-full bg-white border-r shadow-lg z-10">
        
        {/* الشريط العلوي */}
        <div className="p-4 border-b bg-white flex justify-between items-center sticky top-0 z-20">
          <h1 className="text-xl font-bold text-gray-800">تخصيص الصفحة 🎨</h1>
          <button onClick={saveChanges} disabled={saving} className="flex items-center gap-2 bg-black text-white px-6 py-2 rounded-full hover:bg-gray-800 transition shadow-lg">
            {saving ? 'جاري الحفظ...' : 'نشر التعديلات'}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8 bg-gray-50/50">
          
          {/* 1. قسم الصورة الشخصية (مع زر الرفع الجديد) */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm text-center">
            <div className="relative w-24 h-24 mx-auto mb-4 group">
              <img 
                src={profile.avatar_url || "https://via.placeholder.com/150"} 
                className="w-full h-full rounded-full object-cover border-4 border-white shadow-md"
              />
              <label className="absolute inset-0 flex items-center justify-center bg-black/50 text-white rounded-full opacity-0 group-hover:opacity-100 cursor-pointer transition backdrop-blur-sm">
                <Upload size={20} />
                <input type="file" accept="image/*" onChange={uploadAvatar} className="hidden" disabled={uploading} />
              </label>
            </div>
            {uploading && <p className="text-xs text-blue-600 font-bold animate-pulse">جاري الرفع...</p>}
            <input 
              value={profile.full_name || ''} 
              onChange={(e) => setProfile({...profile, full_name: e.target.value})}
              className="text-center font-bold text-lg w-full border-none focus:ring-0 placeholder-gray-400"
              placeholder="اكتب اسمك هنا"
            />
          </div>

          {/* 2. قسم القوالب (Themes) */}
          <div>
            <h3 className="text-sm font-bold text-gray-500 mb-3 uppercase tracking-wider flex items-center gap-2">
              <Palette size={16} /> اختر التصميم
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {THEMES.map((theme) => (
                <button
                  key={theme.id}
                  onClick={() => applyTheme(theme)}
                  className={`p-3 rounded-xl border-2 text-right transition flex items-center justify-between group ${profile.background_color === theme.bg ? 'border-blue-500 ring-1 ring-blue-500' : 'border-transparent hover:bg-gray-100'}`}
                  style={{ backgroundColor: theme.bg }}
                >
                  <span style={{ color: theme.text }} className="font-medium text-sm">{theme.name}</span>
                  {profile.background_color === theme.bg && <div className="w-2 h-2 bg-blue-500 rounded-full"></div>}
                </button>
              ))}
            </div>
          </div>

          <hr className="border-gray-200" />

          {/* 3. قائمة البلوكات */}
          <div className="space-y-4">
            {profile.blocks.map((block, index) => (
              <div key={block.id || index} className="group bg-white p-4 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all relative">
                <div className="flex justify-between items-center mb-3 pb-2 border-b border-gray-100">
                  <div className="flex items-center gap-2 text-gray-500 text-sm font-medium uppercase tracking-wider">
                    <GripVertical size={16} />
                    {block.type === 'header' ? 'نص' : block.type === 'link' ? 'رابط' : 'فيديو'}
                  </div>
                  <button onClick={() => removeBlock(index)} className="text-red-400 hover:text-red-600 p-1"><Trash2 size={16} /></button>
                </div>
                
                {/* حقول الإدخال (نفس السابق) */}
                <div className="space-y-3">
                  {block.type === 'header' && (
                    <input type="text" value={block.data.text} onChange={(e) => updateBlock(index, 'text', e.target.value)} className="w-full border-b p-2 outline-none focus:border-blue-500" placeholder="العنوان..." />
                  )}
                  {block.type === 'link' && (
                    <>
                      <input type="text" value={block.data.title} onChange={(e) => updateBlock(index, 'title', e.target.value)} className="w-full border p-2 rounded mb-2" placeholder="عنوان الزر" />
                      <input type="url" value={block.data.url} onChange={(e) => updateBlock(index, 'url', e.target.value)} className="w-full border p-2 rounded text-sm font-mono text-gray-500" placeholder="https://" />
                      <input type="color" value={block.data.color} onChange={(e) => updateBlock(index, 'color', e.target.value)} className="w-full h-8 cursor-pointer" />
                    </>
                  )}
                  {block.type === 'youtube' && (
                    <input type="url" value={block.data.url} onChange={(e) => updateBlock(index, 'url', e.target.value)} className="w-full border p-2 rounded text-red-500 text-sm" placeholder="رابط يوتيوب..." />
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* أزرار الإضافة */}
          <div className="grid grid-cols-3 gap-3">
            <button onClick={() => addBlock('header')} className="p-4 border-2 border-dashed rounded-xl hover:border-black hover:bg-gray-50 transition font-bold text-gray-500">T نص</button>
            <button onClick={() => addBlock('link')} className="p-4 border-2 border-dashed rounded-xl hover:border-blue-500 hover:bg-blue-50 hover:text-blue-600 transition font-bold text-gray-500">🔗 رابط</button>
            <button onClick={() => addBlock('youtube')} className="p-4 border-2 border-dashed rounded-xl hover:border-red-500 hover:bg-red-50 hover:text-red-600 transition font-bold text-gray-500">▶ فيديو</button>
          </div>

        </div>
      </div>

      {/* === المعاينة الحية (Live Preview) === */}
      <div className="hidden md:flex w-1/2 bg-gray-100 items-center justify-center p-8 relative">
        <div className="mockup-phone border-gray-800 border-[12px] rounded-[3rem] h-[650px] w-[320px] overflow-hidden bg-white shadow-2xl ring-4 ring-gray-900/10">
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-1/3 h-7 bg-gray-800 rounded-b-xl z-20"></div>
            <div className="h-full overflow-y-auto custom-scrollbar bg-gray-50">
                <div className="pt-14 px-4 pb-8 min-h-full transition-colors duration-500" style={{ backgroundColor: profile.background_color, color: profile.theme_color }}>
                    <div className="text-center mb-8">
                         <div className="w-24 h-24 rounded-full mx-auto mb-3 overflow-hidden border-4 border-white shadow-md">
                            <img src={profile.avatar_url || `https://api.dicebear.com/9.x/avataaars/svg?seed=${profile.username}`} className="w-full h-full object-cover" />
                         </div>
                         <h2 className="font-bold text-xl">{profile.full_name}</h2>
                         <p className="text-sm opacity-70">@{profile.username}</p>
                    </div>
                    <BlockRenderer blocks={profile.blocks} />
                </div>
            </div>
        </div>
      </div>
    </div>
  );
}