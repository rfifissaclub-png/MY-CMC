export const animations = {
  // Page transitions
  pageVariants: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
  },
  pageTransition: {
    duration: 0.2,
    ease: [0.25, 0.46, 0.45, 0.94],
  },

  // Modal/Dialog
  modalVariants: {
    initial: { opacity: 0, scale: 0.95 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.95 },
  },
  modalTransition: { duration: 0.15 },

  // Dropdowns/Popovers
  dropdownVariants: {
    initial: { opacity: 0, y: -8 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -8 },
  },
  dropdownTransition: { duration: 0.1 },

  // Button hover
  buttonHoverScale: {
    whileHover: { scale: 1.02 },
    whileTap: { scale: 0.98 },
  },

  // Loading spinner
  spinnerVariants: {
    rotate: 360,
  },
  spinnerTransition: {
    duration: 1,
    repeat: Infinity,
    ease: 'linear',
  },

  // List item stagger
  containerVariants: {
    initial: { opacity: 0 },
    animate: {
      opacity: 1,
      transition: {
        staggerChildren: 0.03,
        delayChildren: 0.05,
      },
    },
  },
  itemVariants: {
    initial: { opacity: 0, x: -10 },
    animate: { opacity: 1, x: 0 },
  },

  // Fade in
  fadeIn: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    transition: { duration: 0.2 },
  },

  // Slide in
  slideInLeft: {
    initial: { x: -100, opacity: 0 },
    animate: { x: 0, opacity: 1 },
    transition: { duration: 0.3, ease: 'easeOut' },
  },

  // Pulse
  pulseVariants: {
    scale: [1, 1.05, 1],
  },
  pulseTransition: {
    duration: 2,
    repeat: Infinity,
  },
}
