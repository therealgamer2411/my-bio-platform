'use client';
import { motion } from "framer-motion";
import HeaderBlock from './blocks/HeaderBlock';
import LinkBlock from './blocks/LinkBlock';
import YouTubeBlock from './blocks/YouTubeBlock';

const BLOCKS = {
  header: HeaderBlock,
  link: LinkBlock,
  youtube: YouTubeBlock,
};

// إعدادات الحركة للقائمة (تأخير ظهور العناصر)
const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 }
};

export default function BlockRenderer({ blocks }) {
  if (!blocks || blocks.length === 0) {
    return <div className="text-center text-gray-400 py-10 font-light">مساحة فارغة... بانتظار إبداعك</div>;
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="w-full max-w-lg mx-auto space-y-4 px-4"
    >
      {blocks.map((block, index) => {
        const Component = BLOCKS[block.type];

        if (!Component) return null;

        return (
          <motion.div key={block.id || index} variants={itemVariants}>
            <Component data={block.data} />
          </motion.div>
        );
      })}
    </motion.div>
  );
}