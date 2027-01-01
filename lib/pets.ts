/** The animals that can walk along the bottom of the page. */
export const PETS = [["dog", "Dog"], ["cat", "Cat"], ["cow", "Cow"], ["goat", "Goat"], ["rabbit", "Rabbit"], ["panda", "Panda"], ["pig", "Pig"]] as const;
export type Pet = (typeof PETS)[number][0];
export const petOf = (id: unknown): Pet => PETS.find(([p]) => p === id)?.[0] ?? "dog";
