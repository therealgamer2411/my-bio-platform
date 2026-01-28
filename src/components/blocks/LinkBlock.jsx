'use client';
import { motion } from "framer-motion";
import * as Icons from "lucide-react"; // استيراد كل الأيقونات

export default function LinkBlock({ data }) {
  const { title, url, icon, color = "#2563eb", style = "solid" } = data;

  // تحويل اسم الأيقونة النصي (مثل "Twitter") إلى مكون حقيقي
  const IconComponent = icon && Icons[icon] ? Icons[icon] : null;

  // تحديد الستايل (مملوء أو مفرغ)
  const isSolid = style === "solid";

  return (
    <motion.a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
      className={`
        relative flex items-center w-full p-4 mb-4 rounded-xl transition-all duration-300 group
        ${isSolid ? 'shadow-lg hover:shadow-xl text-white' : 'border-2 hover:bg-gray-50 text-gray-800'}
      `}
      style={{
        backgroundColor: isSolid ? color : 'transparent',
        borderColor: isSolid ? 'transparent' : color,
        color: isSolid ? '#fff' : color
      }}
    >
      {/* منطقة الأيقونة */}
      {IconComponent && (
        <div className={`absolute left-4 ${isSolid ? 'text-white/80' : 'opacity-80'}`}>
          <IconComponent size={24} />
        </div>
      )}

      {/* النص في المنتصف */}
      <span className="mx-auto font-bold text-lg tracking-wide">{title}</span>

      {/* سهم صغير جمالي في النهاية يظهر عند التحويم */}
      <div className="absolute right-4 opacity-0 group-hover:opacity-100 transition-opacity">
        <Icons.ArrowUpRight size={20} />
      </div>
    </motion.a>
  );
}