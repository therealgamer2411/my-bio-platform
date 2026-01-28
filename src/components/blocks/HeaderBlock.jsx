'use client';
import { motion } from "framer-motion";

export default function HeaderBlock({ data }) {
  const { text, level = "h2", align = "center", color = "#1f2937" } = data;

  const styles = {
    h1: "text-4xl font-extrabold mb-6 tracking-tight",
    h2: "text-2xl font-bold mb-4",
    h3: "text-xl font-medium mb-2 opacity-90",
  };

  // يمكن إضافة المزيد من المستويات هنا
  
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      style={{ textAlign: align, color: color }}
      className={styles[level] || styles.h2}
    >
      {text}
    </motion.div>
  );
}