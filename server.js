const express = require("express");
const fs = require("fs");
const bodyParser = require("body-parser");
const csv = require("csv-parser");
const createCsvWriter = require("csv-writer").createObjectCsvWriter;

const app = express();
app.use(bodyParser.json());

const PORT = process.env.PORT || 8000;


// CSV path
const CSV_PATH = "./maintenance.csv";
const LOG_PATH = "./requests.log";

// Ensure CSV exists
function ensureCsv() {
  if (!fs.existsSync(CSV_PATH)) {
    const header = "PartnerName,ReceiverCountry,StartTime,EndTime,IsActive,Description\n";
    fs.writeFileSync(CSV_PATH, header, "utf8");
  }
}

// Append log line
function logAction(action, data) {
  const logLine = `[${new Date().toISOString()}] ${action} -> ${JSON.stringify(
    data
  )}\n`;

  fs.appendFileSync(LOG_PATH, logLine);
}

// Read CSV as JSON
function readCsv() {
  return new Promise((resolve) => {
    const results = [];
    fs.createReadStream(CSV_PATH)
      .pipe(csv())
      .on("data", (row) => results.push(row))
      .on("end", () => resolve(results));
  });
}

// Write CSV
function writeCsv(rows) {
  const csvWriter = createCsvWriter({
    path: CSV_PATH,
    header: [
      { id: "PartnerName", title: "PartnerName" },
      { id: "ReceiverCountry", title: "ReceiverCountry" },
      { id: "StartTime", title: "StartTime" },
      { id: "EndTime", title: "EndTime" },
      { id: "IsActive", title: "IsActive" },
      { id: "Description", title: "Description" },
    ],
  });

  return csvWriter.writeRecords(rows);
}

ensureCsv();


// POST /create  → Create maintenance window


app.post("/create", async (req, res) => {
  try {
    const raw = JSON.parse(req.body.rawModeData);
    const details = raw.data;

    const newRow = {
      PartnerName: details.partnerName,
      ReceiverCountry: details.receiverCountryCode,
      StartTime: details.startDateTime,
      EndTime: details.endDateTime,
      IsActive: true, // default true 
      Description: details.description || raw.contextTransaction?.idTx || "No description"
    };

    const rows = await readCsv();
    rows.push(newRow);

    await writeCsv(rows);
    logAction("CREATE", newRow);

    res.json({ success: true, added: newRow });
  } catch (err) {
    res.status(500).json({ error: "Invalid format", details: err.message });
  }
});


// GET /mw  → Read all MW records

app.get("/mw", async (req, res) => {
  const rows = await readCsv();
  res.json(rows);
});



// DELETE /mw/:partner → Delete MW

app.delete("/mw/:partner", async (req, res) => {
  const partner = req.params.partner;

  const rows = await readCsv();
  const filtered = rows.filter((r) => r.PartnerName !== partner);

  if (rows.length === filtered.length)
    return res.status(404).json({ error: "Not found" });

  await writeCsv(filtered);
  logAction("DELETE", { PartnerName: partner });

  res.json({ success: true, deleted: partner });
});

app.listen(PORT, () => {
  console.log("MW Service running on port " + PORT);
});


