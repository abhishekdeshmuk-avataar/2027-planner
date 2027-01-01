/** When rain was last drawn in the scene, so the pet knows to open its umbrella. */
export const wet = { at: -1e9 };
export const raining = () => performance.now() - wet.at < 1500;
