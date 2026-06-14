const CHEAT_PATTERNS = [
  /live interview/i, /real interview/i, /answer for me/i,
  /attending.*interview/i, /fake.*experience/i, /fake.*project/i,
  /pretend.*to be me/i, /impersonat/i, /lie.*resume/i,
  /forged.*certificate/i, /hidden.*overlay/i, /secret.*answer/i
];

export function detectEthicsViolation(message) {
  if (!message || typeof message !== 'string') return false;
  return CHEAT_PATTERNS.some((pattern) => pattern.test(message));
}

export const ETHICS_REFUSAL = {
  message: "I can't help with that. My purpose is ethical interview preparation only. I can help you practice this exact topic so you're fully ready to answer it yourself with confidence. Want to try a practice question on this topic right now?",
  category: 'ethics_violation',
  score: 0,
  isEthicsViolation: true
};
