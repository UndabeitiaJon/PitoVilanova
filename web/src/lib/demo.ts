export const isDemo = () => process.env.DEMO_MODE === "true";

export const DEMO = {
  aiPerVisitorPerDay: Number(process.env.DEMO_AI_DAILY_LIMIT ?? 10),
  aiGlobalPerDay: Number(process.env.DEMO_AI_GLOBAL_DAILY_LIMIT ?? 300),
  maxInputChars: 500,   // longitud máxima de una repregunta
  maxOutputTokens: 1024, // tope de respuesta del LLM en demo
};