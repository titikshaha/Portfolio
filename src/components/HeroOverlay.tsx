import { motion, AnimatePresence } from 'framer-motion';

interface HeroOverlayProps {
  visible: boolean;
}

export default function HeroOverlay({ visible }: HeroOverlayProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="hero-overlay"
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 1.2, ease: 'easeOut', delay: 0.5 }}
        >
          <motion.div
            className="hero-label"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.0, duration: 0.8 }}
          >
            — portfolio
          </motion.div>
          <motion.h1
            className="hero-name"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 1.0 }}
          >
            Titiksha Yadav
          </motion.h1>
          <motion.p
            className="hero-bio"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1, duration: 1.0 }}
          >
            I work at the intersection of product, growth, and engineering —
            the kind of person who reads the codebase and the user research
            in the same afternoon. CS grad, currently building at Builtattic.
            Looking for the next small team doing something worth doing.
          </motion.p>
          <motion.div
            className="hero-hint"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.7, 0.4, 0.7] }}
            transition={{ delay: 2.5, duration: 2, repeat: Infinity, repeatType: 'reverse' }}
          >
            ↓ click a planet to explore
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
