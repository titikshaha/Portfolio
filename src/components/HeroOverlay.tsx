import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';

interface HeroOverlayProps {
  visible: boolean;
}

export default function HeroOverlay({ visible }: HeroOverlayProps) {
  const [showBio, setShowBio] = useState(false);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="hero-overlay"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -16 }}
          transition={{ duration: 1.0, ease: 'easeOut', delay: 0.4 }}
        >
          <motion.div
            className="hero-label"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9, duration: 0.7 }}
          >
            — portfolio
          </motion.div>

          {/* Name — hoverable to reveal bio */}
          <motion.h1
            className="hero-name"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.9 }}
            onMouseEnter={() => setShowBio(true)}
            onMouseLeave={() => setShowBio(false)}
            style={{ cursor: 'default', pointerEvents: 'auto' }}
          >
            Titiksha Yadav
          </motion.h1>

          {/* Bio — only on hover */}
          <AnimatePresence>
            {showBio && (
              <motion.p
                className="hero-bio"
                initial={{ opacity: 0, y: 6, height: 0 }}
                animate={{ opacity: 1, y: 0, height: 'auto' }}
                exit={{ opacity: 0, y: 4, height: 0 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
                style={{ overflow: 'hidden' }}
              >
                I work at the intersection of product, growth, and engineering —
                the kind of person who reads the codebase and the user research
                in the same afternoon. CS grad, currently building at Builtattic.
                Looking for the next small team doing something worth doing.
              </motion.p>
            )}
          </AnimatePresence>

          <motion.div
            className="hero-hint"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.6, 0.35, 0.6] }}
            transition={{ delay: 2.2, duration: 2.4, repeat: Infinity, repeatType: 'reverse' }}
          >
            ↓ click a planet to explore
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
