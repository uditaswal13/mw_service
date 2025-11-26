# Issue - 
There are a lot of cases , where we have seen hundreds of transactions get rejected by before L2 is able to react and place maintainance window to start holding the transactions at apn end

# Goal -
 For issue where we impact is high and maintenance window is required automatically place mw via calling mw service. 

# Proof of Concept - 
Write a workflow for that triggers an event and  sends an api call to the mw service with PartnerName,ReceiverCountry,StartTime,EndTime,IsActive,Description.
Create a simple api in node in local that exposes an endpoint and updates the  following in a csv file - PartnerName,ReceiverCountry,StartTime,EndTime,IsActive,Description
Log the request in a log file.

# Flow - 
mw-service/
│
├── server.js
├── middleware.csv    ← auto created on first save
└── requests.log      ← proof log

# Project initialization -
npm init -y
npm install express body-parser csv-writer csv-parser
npm install -g localtunnel
node server.js
in a separate terminal run:
npx localtunnel --port 5000 --subdomain myapi

# Request -
LocalHost: http://localhost:5000/create

// Sample Payload (copied from conflunce MW Postman Collection):
{
  "contextTransaction": {
    "idTx": "string",
    "idUser": "string"
  },
  "data": {
    "mwId": 6,
    "receiverCountryCode": "MN",
    "startDateTime": "2019-08-18 04:01",
    "endDateTime": "2030-08-18 12:45",
    "partnerName": "YESB",
    "description": "KUB-12335"
  },
  "attributes": [
    {
      "name": "string",
      "value": "string"
    }
  ]
}

# Postman request -
{
  "rawModeData": "{\n  \"contextTransaction\": {\n    \"idTx\": \"INC12345\",\n    \"idUser\": \"udit\"\n  },\n  \"data\": {\n        \"mwId\": 6,\n        \"receiverCountryCode\": \"MN\",\n        \"startDateTime\": \"2019-08-18 04:01\",\n        \"endDateTime\": \"2030-08-18 12:45\",\n        \"partnerName\": \"YESB\",\n        \"description\": \"KUB-12335\"\n    }\n}"
}

# why use render ?
Becuase Ngrok, LocalTunnel, CloudFlare are getting blocked by wu