import { useState } from "react";
// The scene of an ad. Its light takes 900 ms to change (scene.css), and none at all with reduced motion.
export const useScene = (first) => useState(first);
