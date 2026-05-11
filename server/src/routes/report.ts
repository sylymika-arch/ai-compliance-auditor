import { Router } from "express";

export const reportRouter = Router();

reportRouter.post("/", (req, res) => {
  res.json({
    route: "report",
    received: req.body,
    message: "Report route scaffold ready for server-side narrative generation.",
  });
});
