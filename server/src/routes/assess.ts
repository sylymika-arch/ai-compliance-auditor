import { Router } from "express";

export const assessRouter = Router();

assessRouter.post("/", async (req, res) => {
  const apiKeyConfigured = Boolean(process.env.GROQ_API_KEY);

  res.json({
    route: "assess",
    apiKeyConfigured,
    received: req.body,
    message: "Proxy scaffold ready. Add Groq completion logic here without exposing secrets to the client.",
  });
});
