#!/usr/bin/nodejs
const express = require("express"    );
const cors    = require("cors"       );
const bp      = require("body-parser");

var app = express();

app.use(bp.json({limit : "10mb"}));
app.use(cors());
app.use(bp.urlencoded({extended : true}));
app.use(express.static(__dirname + "/public"));
app.set("trust proxy", true);

app.get("/", (req, res) => {
	res.sendFile("views/index.html", {root : __dirname});
});

app.use((req, res) => {
	res.redirect("/");
});

app.listen(8003);
