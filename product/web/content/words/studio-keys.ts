/** What the studio says to whoever works without a finger or a mouse. */
export const keyWords = {
  how: 'Enter changes it. Space shows what else you can do. Alt and an arrow move it. Delete takes it off.',
  place: (now: number, all: number) => `It is number ${now} of ${all} now.`,
  up: (name: string) => `Move ${name} up`,
  down: (name: string) => `Move ${name} down`,
} as const;
