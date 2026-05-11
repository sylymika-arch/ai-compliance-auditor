import cors from "cors";
import express from "express";

import { assessRouter } from "./routes/assess";
import { mappingRouter } from "./routes/mapping";
import { reportRouter } from "./routes/report";

const app = express();
const port = Number(process.env.PORT ?? 8787);

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "auditai-proxy" });
});

app.use("/assess", assessRouter);
app.use("/mapping", mappingRouter);
app.use("/report", reportRouter);

app.listen(port, () => {
  console.log(`AuditAI proxy listening on http://localhost:${port}`);
});
