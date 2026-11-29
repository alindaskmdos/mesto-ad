import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_MESTO_");
  const requiredVariables = ["VITE_MESTO_COHORT", "VITE_MESTO_TOKEN"];
  const missingVariables = requiredVariables.filter(
    (name) => !env[name]?.trim(),
  );

  if (command === "build" && missingVariables.length > 0) {
    throw new Error(`Заполните настройки API: ${missingVariables.join(", ")}`);
  }

  return {
    base: "./",
    server: {
      open: true,
    },
  };
});
